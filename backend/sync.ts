const headers = {
  "Access-Control-Allow-Origin": "https://kebohn.github.io",
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};
const reply = (body: unknown, status = 200) =>
  Response.json(body, { status, headers });

function valid(
  data: Record<string, { plan: number[]; checks: Record<string, boolean> }>,
) {
  return (
    data &&
    typeof data === "object" &&
    !Array.isArray(data) &&
    Object.entries(data).every(
      ([day, w]) =>
        /^-?\d{1,7}$/.test(day) &&
        w &&
        Array.isArray(w.plan) &&
        w.plan.length === 7 &&
        new Set(w.plan).size === 7 &&
        w.plan.every((x) => Number.isInteger(x) && x >= 0 && x < 40) &&
        w.checks &&
        typeof w.checks === "object" &&
        !Array.isArray(w.checks) &&
        Object.entries(w.checks).every(
          ([k, v]) =>
            /^[0-6]-\d{1,2}-.{1,80}$/.test(k) && typeof v === "boolean",
        ),
    )
  );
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
  if (Number(req.headers.get("content-length")) > 200000) return reply({}, 413);
  const raw = await req.text();
  if (raw.length > 160000) return reply({}, 413);
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    return reply({}, 400);
  }
  if (typeof input?.key !== "string" || !/^([a-f0-9]{64})$/.test(input.key))
    return reply({}, 400);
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
