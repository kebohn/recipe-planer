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
  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(input.key),
  );
  const room = Array.from(new Uint8Array(hash), (x) =>
    x.toString(16).padStart(2, "0"),
  ).join("");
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
