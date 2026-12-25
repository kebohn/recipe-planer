import {
  generateRegistrationOptions,
  generateAuthenticationOptions,
  verifyRegistrationResponse,
  verifyAuthenticationResponse,
} from "@simplewebauthn/server";
import { isoBase64URL } from "@simplewebauthn/server/helpers";
const rpID = "kebohn.github.io",
  expectedOrigin = "https://" + rpID;
const json = (value: unknown, status = 200) =>
  Response.json(value, {
    status,
    headers: {
      "Access-Control-Allow-Origin": expectedOrigin,
      "Cache-Control": "no-store",
    },
  });
export async function passkey(
  input: any,
  db: D1Database,
  room: string,
  token: string,
) {
  try {
    const reg = input.step === "register",
      now = Date.now();
    if (!reg && input.step !== "login") return json({}, 400);
    if (
      reg &&
      !(await db.prepare("SELECT 1 FROM plans WHERE room=?").bind(room).first())
    )
      return json({}, 403);
    if (!input.response) {
      const name = String(input.name || "").trim();
      if (reg && !/^[\p{L}\p{N} ._-]{1,36}$/u.test(name)) return json({}, 400);
      const options = reg
        ? await generateRegistrationOptions({
            rpID,
            rpName: "Tischzeit",
            userName: name,
            attestationType: "none",
            authenticatorSelection: {
              residentKey: "required",
              userVerification: "required",
            },
          })
        : await generateAuthenticationOptions({
            rpID,
            userVerification: "required",
          });
      await db.batch([
        db.prepare("DELETE FROM login_challenges WHERE expires<?").bind(now),
        db
          .prepare(
            "INSERT INTO login_challenges(challenge,token,kind,expires) VALUES (?,?,?,?)",
          )
          .bind(options.challenge, token, input.step, now + 180000),
      ]);
      return json({ options });
    }
    const challenge = String(input.challenge);
    const consumed = await db
      .prepare(
        "DELETE FROM login_challenges WHERE challenge=? AND token=? AND kind=? AND expires>?",
      )
      .bind(challenge, token, input.step, now)
      .run();
    if (!consumed.meta.changes) return json({}, 403);
    const args = {
      response: input.response,
      expectedChallenge: challenge,
      expectedOrigin,
      expectedRPID: rpID,
      requireUserVerification: true,
    };
    if (reg) {
      const { verified, registrationInfo } =
        await verifyRegistrationResponse(args);
      if (!verified || !registrationInfo) return json({}, 403);
      const c = registrationInfo.credential;
      await db
        .prepare("INSERT INTO passkeys(id,room,pub,counter) VALUES (?,?,?,?)")
        .bind(c.id, room, isoBase64URL.fromBuffer(c.publicKey), c.counter)
        .run();
      return json({ ok: true });
    }
    const row = await db
      .prepare("SELECT * FROM passkeys WHERE id=?")
      .bind(input.response.id)
      .first<{ id: string; room: string; pub: string; counter: number }>();
    if (!row) return json({}, 403);
    const auth = await verifyAuthenticationResponse({
      ...args,
      credential: {
        id: row.id,
        publicKey: isoBase64URL.toBuffer(row.pub),
        counter: row.counter,
      },
    });
    if (!auth.verified) return json({}, 403);
    const key = Array.from(crypto.getRandomValues(new Uint8Array(32)), (x) =>
      x.toString(16).padStart(2, "0"),
    ).join("");
    const hash = Array.from(
      new Uint8Array(
        await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key)),
      ),
      (x) => x.toString(16).padStart(2, "0"),
    ).join("");
    await db.batch([
      db
        .prepare("UPDATE passkeys SET counter=MAX(counter,?) WHERE id=?")
        .bind(auth.authenticationInfo.newCounter, row.id),
      db
        .prepare("INSERT INTO devices(token,room,expires) VALUES (?,?,0)")
        .bind(hash, row.room),
    ]);
    return json({ deviceKey: key });
  } catch {
    return json({}, 403);
  }
}
