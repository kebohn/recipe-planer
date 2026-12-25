const headers = {
  "Access-Control-Allow-Origin": "https://kebohn.github.io",
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};
const reply = (body: unknown, status = 200) =>
  Response.json(body, { status, headers });

function valid(data: any) {
  const map = (v: any) => !!v && typeof v === "object" && !Array.isArray(v);
  const clean = (v: any, n = 120) =>
    typeof v === "string" &&
    v.length > 0 &&
    v.length <= n &&
    !/[<>\x00]/.test(v);
  const item = (x: any) =>
    x &&
    clean(x.name, 70) &&
    clean(x.unit, 15) &&
    Number.isFinite(x.q) &&
    x.q > 0 &&
    x.q <= 100000;
  if (!map(data)) return false;
  const m = data.meta ?? {};
  if (!map(m)) return false;
  const fields: Record<string, (v: any, k: string) => boolean> = {
    custom: (v, k) =>
      v &&
      Number.isSafeInteger(v.id) &&
      v.id >= 1000 &&
      String(v.id) === k &&
      clean(v.title) &&
      Number.isInteger(v.min) &&
      v.min > 0 &&
      v.min <= 1440 &&
      ["Vegetarisch", "Fisch", "Fleisch"].includes(v.type) &&
      Number.isInteger(v.season) &&
      v.season >= 0 &&
      v.season <= 4 &&
      Array.isArray(v.steps) &&
      v.steps.length > 0 &&
      v.steps.length <= 40 &&
      v.steps.every((s: any) => clean(s, 1500)) &&
      Array.isArray(v.items) &&
      v.items.length > 0 &&
      v.items.length <= 60 &&
      v.items.every(item) &&
      (!v.image ||
        (typeof v.image === "string" &&
          v.image.length < 65000 &&
          /^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(v.image))),
    kids: (v) => Number.isInteger(v) && v >= 0 && v <= 5,
    portions: (v) => Number.isFinite(v) && v >= 0 && v <= 20,
    limits: (v) => Number.isInteger(v) && v >= 0 && v <= 240,
    budget: (v) => Number.isFinite(v) && v >= 0 && v <= 99999,
    inventory: (v) =>
      v &&
      clean(v.name, 100) &&
      clean(v.unit, 15) &&
      Number.isFinite(v.q) &&
      v.q >= 0 &&
      v.q <= 100000,
    slots: (v) =>
      ["out", "left", "away"].includes(v) ||
      (Number.isSafeInteger(v) && v >= 0 && (v < 250 || m.custom?.[v])),
    sources: (v) => clean(v, 140),
    ratings: (v) => Number.isInteger(v) && v >= 0 && v <= 5,
    extra: (v) =>
      item(v) &&
      Number.isInteger(v.week) &&
      typeof v.done === "boolean" &&
      Number.isFinite(v.price) &&
      v.price >= 0,
    stock: (v) => clean(v, 70),
    pins: (v) => typeof v === "boolean",
    prices: (v) =>
      v &&
      Number.isFinite(v.cost) &&
      v.cost >= 0 &&
      Number.isFinite(v.size) &&
      v.size > 0,
  };
  if (
    !Object.entries(m).every(
      ([k, values]) =>
        Object.hasOwn(fields, k) &&
        map(values) &&
        Object.entries(values as object).every(
          ([id, v]) =>
            clean(id, 500) &&
            !["__proto__", "prototype", "constructor"].includes(id) &&
            fields[k](v, id),
        ),
    )
  )
    return false;
  return Object.entries(data).every(
    ([day, w]: [string, any]) =>
      day === "meta" ||
      (/^-?\d{1,7}$/.test(day) &&
        w &&
        Array.isArray(w.plan) &&
        w.plan.length === 7 &&
        new Set(w.plan).size === 7 &&
        w.plan.every(
          (x: number) =>
            Number.isSafeInteger(x) && x >= 0 && (x < 250 || m.custom?.[x]),
        ) &&
        map(w.checks) &&
        Object.entries(w.checks).every(
          ([k, v]) =>
            /^[0-6]-\d{1,16}-.{1,110}$/.test(k) && typeof v === "boolean",
        )),
  );
}
const hosts = [
  "swissmilk.ch",
  "fooby.ch",
  "migusto.migros.ch",
  "bettybossi.ch",
  "essen-und-trinken.de",
  "chefkoch.de",
  "dieessperten.at",
  "gutekueche.ch",
];
async function importRecipe(address: string) {
  try {
    let url = new URL(address);
    const controller = AbortSignal.timeout(9000);
    for (let i = 0; i < 4; i++) {
      if (
        url.protocol !== "https:" ||
        url.port ||
        url.username ||
        url.password ||
        !hosts.includes(url.hostname.replace(/^www\./, ""))
      )
        return reply({ error: "domain" });
      const res = await fetch(url, {
        redirect: "manual",
        signal: controller,
        headers: { Accept: "text/html" },
      });
      if (
        res.status >= 300 &&
        res.status < 400 &&
        res.headers.get("location")
      ) {
        url = new URL(res.headers.get("location")!, url);
        continue;
      }
      if (
        !res.ok ||
        !res.body ||
        !res.headers.get("content-type")?.includes("html")
      )
        break;
      const reader = res.body.getReader(),
        decoder = new TextDecoder();
      let html = "";
      while (html.length < 2500000) {
        const chunk = await reader.read();
        if (chunk.done) break;
        html += decoder.decode(chunk.value, { stream: true });
      }
      await reader.cancel();
      const find = (v: any, depth = 0): any => {
        if (!v || typeof v !== "object" || depth > 8) return;
        if (
          [v["@type"]].flat().includes("Recipe") &&
          Array.isArray(v.recipeIngredient)
        )
          return v;
        for (const child of Object.values(v)) {
          const hit = find(child, depth + 1);
          if (hit) return hit;
        }
      };
      for (const match of html.split(/<script\b/i).slice(1)) {
        if (!/^[^>]*application\/ld\+json/i.test(match)) continue;
        try {
          const r = find(
            JSON.parse(
              match.slice(match.indexOf(">") + 1).split(/<\/script/i)[0],
            ),
          );
          if (!r) continue;
          const steps = (v: any): string[] =>
            Array.isArray(v)
              ? v.flatMap(steps)
              : typeof v === "string"
                ? [v]
                : v?.text
                  ? [v.text]
                  : v?.itemListElement
                    ? steps(v.itemListElement)
                    : [];
          return reply({
            title: String(r.name),
            items: r.recipeIngredient.slice(0, 60).map(String),
            steps: steps(r.recipeInstructions).slice(0, 40),
            time: r.totalTime,
            yield: r.recipeYield,
          });
        } catch {}
      }
      break;
    }
  } catch {}
  return reply({ error: "missing" });
}
async function digest(value: string) {
  const buf = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return Array.from(new Uint8Array(buf), (x) =>
    x.toString(16).padStart(2, "0"),
  ).join("");
}
export async function sync(req: Request, db: D1Database, configKey?: string) {
  if (
    req.method !== "POST" ||
    req.headers.get("origin") !== headers["Access-Control-Allow-Origin"]
  )
    return reply({}, 403);
  if (Number(req.headers.get("content-length")) > 1800000)
    return reply({}, 413);
  const raw = await req.text();
  if (raw.length > 1300000) return reply({}, 413);
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    return reply({}, 400);
  }
  if (typeof input?.key !== "string" || !/^([a-f0-9]{64})$/.test(input.key))
    return reply({}, 400);
  if (input.action === "import") return importRecipe(input.url);
  const token = await digest(input.key);
  const now = Date.now();
  if (input.action === "join") {
    if (
      typeof input.code !== "string" ||
      !/^([A-HJ-NP-Z2-9]{10})$/.test(input.code)
    )
      return reply({}, 400);
    // Only the first redemption changes the temporary row into a device.
    const result = await db
      .prepare(
        "UPDATE devices SET token=?,expires=0 WHERE token=? AND expires>?",
      )
      .bind(token, await digest("pair:" + input.code), now)
      .run();
    return result.meta.changes ? reply({ joined: true }) : reply({}, 404);
  }
  const device = await db
    .prepare("SELECT room FROM devices WHERE token=? AND expires=0")
    .bind(token)
    .first<{ room: string }>();
  const room = device?.room ?? token;
  if (input.action === "passkey")
    return (await import("./passkeys.ts")).passkey(input, db, room, token);
  if (input.action === "barcode") {
    if (!/^\d{8,14}$/.test(input.code)) return reply({}, 400);
    try {
      const data: any = await (
        await fetch(
          "https://prices.openfoodfacts.org/api/v1/prices?product_code=" +
            input.code +
            "&size=100",
          { signal: AbortSignal.timeout(8500) },
        )
      ).json();
      const offers = data.items
        .filter(
          (x: any) =>
            x.product?.code === input.code &&
            x.currency === "CHF" &&
            /migros|coop/i.test(x.location?.osm_name) &&
            x.price > 0,
        )
        .sort((a: any, b: any) => b.date.localeCompare(a.date))
        .slice(0, 12)
        .map((x: any) => ({
          name: x.product.product_name,
          store: x.location.osm_name,
          place: x.location.osm_address_city,
          date: x.date,
          price: x.price,
          q: x.product.product_quantity,
          unit: x.product.product_quantity_unit,
        }));
      return reply({ offers });
    } catch {
      return reply({ offers: [] });
    }
  }
  if (input.action === "github") return githubLogin(input, db, room, configKey);
  if (input.action === "pair") {
    if (
      !(await db.prepare("SELECT 1 FROM plans WHERE room=?").bind(room).first())
    )
      return reply({}, 404);
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const code = Array.from(
      crypto.getRandomValues(new Uint8Array(10)),
      (x) => alphabet[x % 32],
    ).join("");
    const expires = now + 600000;
    await db.batch([
      db
        .prepare(
          "DELETE FROM devices WHERE expires>0 AND (room=? OR expires<=?)",
        )
        .bind(room, now),
      db
        .prepare("INSERT INTO devices(token,room,expires) VALUES (?,?,?)")
        .bind(await digest("pair:" + code), room, expires),
    ]);
    return reply({ code, expires });
  }
  if (input.action !== undefined) return reply({}, 400);
  const { data, version } = input;
  if (data !== undefined) {
    if (!valid(data) || !Number.isSafeInteger(version) || version < 0)
      return reply({}, 400);
    const json = JSON.stringify(data);
    const result =
      version === 0
        ? await db
            .prepare(
              "INSERT OR IGNORE INTO plans(room,version,data) VALUES (?,1,?)",
            )
            .bind(room, json)
            .run()
        : await db
            .prepare(
              "UPDATE plans SET data=?,version=version+1 WHERE room=? AND version=?",
            )
            .bind(json, room, version)
            .run();
    if (result.meta.changes) return reply({ version: version + 1 });
  }
  const row = await db
    .prepare("SELECT version,data FROM plans WHERE room=?")
    .bind(room)
    .first<{ version: number; data: string }>();
  if (!row) return reply({ version: 0 }, 404);
  return reply(
    {
      version: row.version,
      data: version === row.version ? undefined : JSON.parse(row.data),
    },
    data === undefined ? 200 : 409,
  );
}

const owner = 45978990;
const redirect = "https://kebohn.github.io/recipe-planer/";
const githubHeaders = { "User-Agent": "Tischzeit", Accept: "application/json" };
async function githubLogin(
  input: any,
  db: D1Database,
  room: string,
  configKey?: string,
) {
  if (!configKey || !/^[0-9a-f]{64}$/.test(configKey))
    return reply({ error: "config" }, 503);
  const config = await db
    .prepare("SELECT client,secret,room FROM github_login WHERE owner=?")
    .bind(owner)
    .first<{ client: string; secret: string; room: string | null }>();
  if (input.step === "start")
    return reply({ client: config?.client ?? null, linked: !!config?.room });
  if (
    typeof input.code !== "string" ||
    !/^[-a-zA-Z0-9_]{8,256}$/.test(input.code)
  )
    return reply({ error: "code" }, 400);
  const key = await crypto.subtle.importKey(
    "raw",
    Uint8Array.from(configKey.match(/../g)!, (x) => parseInt(x, 16)),
    "AES-GCM",
    false,
    ["encrypt", "decrypt"],
  );
  if (input.step === "register" && !config) {
    const res = await fetch(
      "https://api.github.com/app-manifests/" + input.code + "/conversions",
      {
        method: "POST",
        headers: { ...githubHeaders, Accept: "application/vnd.github+json" },
        redirect: "error",
      },
    );
    if (!res.ok) return reply({ error: "manifest" }, 400);
    const app: any = await res.json();
    if (app.owner?.id !== owner || !app.client_id || !app.client_secret)
      return reply({ error: "owner" }, 403);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const sealed = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      new TextEncoder().encode(app.client_secret),
    );
    const secret = btoa(String.fromCharCode(...iv, ...new Uint8Array(sealed)));
    await db
      .prepare("INSERT INTO github_login(owner,client,secret) VALUES(?,?,?)")
      .bind(owner, app.client_id, secret)
      .run();
    return reply({ client: app.client_id });
  }
  if (
    input.step !== "login" ||
    !config ||
    typeof input.verifier !== "string" ||
    !/^[a-f0-9]{64}$/.test(input.verifier)
  )
    return reply({ error: "request" }, 400);
  const bytes = Uint8Array.from(atob(config.secret), (x) => x.charCodeAt(0));
  const secret = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: bytes.slice(0, 12) },
    key,
    bytes.slice(12),
  );
  const exchange = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    redirect: "error",
    headers: githubHeaders,
    body: new URLSearchParams({
      client_id: config.client,
      client_secret: new TextDecoder().decode(secret),
      code: input.code,
      redirect_uri: redirect,
      code_verifier: input.verifier,
    }),
  });
  if (!exchange.ok) return reply({ error: "exchange" }, 403);
  const result: any = await exchange.json();
  if (!result.access_token) return reply({ error: "login" }, 403);
  const user = await fetch("https://api.github.com/user", {
    headers: {
      ...githubHeaders,
      Authorization: "Bearer " + result.access_token,
    },
    redirect: "error",
  });
  if (!user.ok || ((await user.json()) as { id: number }).id !== owner)
    return reply({ error: "owner" }, 403);
  // Only an authenticated owner can bind the original plan. Never rebind on a later login.
  if (!config.room) {
    if (!input.bind) return reply({ error: "unlinked" }, 409);
    const existing = await db
      .prepare("SELECT 1 FROM plans WHERE room=?")
      .bind(room)
      .first();
    if (!existing) {
      if (!valid(input.data)) return reply({ error: "plan" }, 400);
      await db
        .prepare("INSERT OR IGNORE INTO plans(room,version,data) VALUES(?,1,?)")
        .bind(room, JSON.stringify(input.data))
        .run();
    }
    await db
      .prepare("UPDATE github_login SET room=? WHERE owner=? AND room IS NULL")
      .bind(room, owner)
      .run();
  }
  const deviceKey = Array.from(
    crypto.getRandomValues(new Uint8Array(32)),
    (x) => x.toString(16).padStart(2, "0"),
  ).join("");
  await db
    .prepare(
      "INSERT INTO devices(token,room,expires) SELECT ?,room,0 FROM github_login WHERE owner=? AND room IS NOT NULL",
    )
    .bind(await digest(deviceKey), owner)
    .run();
  return reply({ deviceKey });
}
