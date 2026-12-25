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
export async function sync(req: Request, db: D1Database) {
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
