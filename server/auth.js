// Password hashing and login tokens.
// Built only with Node's own "crypto" module (no extra packages needed).
//
// 1. Passwords are never stored as plain text. We store a "hash" made with scrypt.
// 2. After a correct login, the server gives the admin a signed token (JWT, HS256).
//    The website sends this token with every admin request.

import crypto from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(crypto.scrypt);

// ---------- Passwords ----------

// Turns a password into text like  scrypt$<salt>$<hash>
export async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${key.toString("hex")}`;
}

// Checks a typed password against the stored hash
export async function verifyPassword(password, stored) {
  try {
    const [scheme, saltHex, keyHex] = String(stored).split("$");
    if (scheme !== "scrypt" || !saltHex || !keyHex) return false;

    const expected = Buffer.from(keyHex, "hex");
    const actual = await scrypt(
      String(password),
      Buffer.from(saltHex, "hex"),
      expected.length
    );
    return crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

// ---------- Tokens (JWT, HS256) ----------

const toBase64Url = (text) => Buffer.from(text).toString("base64url");

export function signToken(payload, secret, expiresInSeconds) {
  const now = Math.floor(Date.now() / 1000);
  const header = toBase64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = toBase64Url(
    JSON.stringify({ ...payload, iat: now, exp: now + expiresInSeconds })
  );
  const signature = crypto
    .createHmac("sha256", secret)
    .update(`${header}.${body}`)
    .digest("base64url");

  return `${header}.${body}.${signature}`;
}

// Returns the token's data if it is real and not expired, otherwise null
export function verifyToken(token, secret) {
  try {
    const parts = String(token).split(".");
    if (parts.length !== 3) return null;

    const [header, body, signature] = parts;

    const expected = crypto
      .createHmac("sha256", secret)
      .update(`${header}.${body}`)
      .digest();
    const given = Buffer.from(signature, "base64url");

    if (given.length !== expected.length) return null;
    if (!crypto.timingSafeEqual(given, expected)) return null;

    const headerData = JSON.parse(Buffer.from(header, "base64url").toString());
    if (headerData.alg !== "HS256") return null;

    const payload = JSON.parse(Buffer.from(body, "base64url").toString());
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;

    return payload;
  } catch {
    return null;
  }
}
