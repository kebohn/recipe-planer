import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { sync } from "../backend/sync.ts";
const db = new DatabaseSync(":memory:");
for (const name of ["schema", "pairing", "github"])
  db.exec(readFileSync("backend/" + name + ".sql", "utf8"));
const d1 = {
  prepare(sql) {
    return {
      bind(...args) {
        const stmt = db.prepare(sql);
        return {
          first: () => stmt.get(...args),
          run: () => ({ meta: stmt.run(...args) }),
        };
      },
    };
  },
};
const key = "a".repeat(64),
  verifier = "b".repeat(64),
  code = "samplecode";
async function call(payload) {
  const req = new Request("https://example.test/plan", {
    method: "POST",
    headers: { origin: "https://kebohn.github.io" },
    body: JSON.stringify({ key, ...payload }),
  });
  const r = await sync(req, d1, "c".repeat(64));
  return [r.status, await r.json()];
}
let id = 1;
globalThis.fetch = async (url) =>
  Response.json(
    url.endsWith("conversions")
      ? { owner: { id }, client_id: "sample", client_secret: "private" }
      : url.endsWith("access_token")
        ? { access_token: "test" }
        : { id },
  );
const register = { action: "github", step: "register", code };
assert.equal((await call(register))[0], 403);
id = 45978990;
assert.equal((await call(register))[1].client, "sample");
const data = { 20000: { plan: [40, 41, 42, 3, 4, 5, 6], checks: {} } };
await call({ version: 0, data });
const login = { action: "github", step: "login", code, verifier, bind: true };
id = 999;
assert.equal((await call(login))[0], 403);
id = 45978990;
assert.ok((await call(login))[1].deviceKey);
const newDevice = (
  await call({ ...login, key: "d".repeat(64), bind: false })
)[1].deviceKey;
assert.deepEqual((await call({ key: newDevice }))[1].data, data);
console.log("Account checks passed with simulated GitHub");
const own = {
  id: 1001,
  title: "Pilzreis",
  type: "Vegetarisch",
  season: 0,
  min: 20,
  steps: ["Kochen"],
  items: [{ q: 300, name: "Reis", unit: "g" }],
};
const full = {
  20000: { plan: [1001, 249, 3, 4, 5, 6, 7], checks: {} },
  meta: {
    custom: { 1001: own },
    ratings: { 99: 1 },
    kids: { 249: 2 },
    portions: { adults: 2, kids: 2, share: 0.5 },
    slots: { "20000-l": 180, "20001-d": "out" },
    limits: { 0: 25 },
    budget: { max: 120 },
    pins: { "20000-0": true },
  },
};
const probe = { key: "d".repeat(64) };
assert.equal((await call({ ...probe, version: 0, data: full }))[0], 200);
assert.deepEqual((await call({ ...probe, version: 0 }))[1].data, full);
assert.equal(
  (await call({ ...probe, version: 1, data: { ...full, meta: {} } }))[0],
  400,
);
globalThis.fetch = async () =>
  new Response(
    '<script type="application/ld+json">' +
      JSON.stringify({
        "@type": "Recipe",
        name: "Test",
        recipeIngredient: ["200 g Reis"],
        recipeInstructions: [{ text: "Kochen" }],
      }) +
      "</script>",
    { headers: { "Content-Type": "text/html" } },
  );
assert.deepEqual(
  (await call({ action: "import", url: "https://www.swissmilk.ch/test" }))[1]
    .items,
  ["200 g Reis"],
);
assert.equal(
  (await call({ action: "import", url: "https://example.org/test" }))[1].error,
  "domain",
);
