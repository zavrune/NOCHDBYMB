import { cache } from "react";
import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, count, eq, gt, lt } from "drizzle-orm";
import { db } from "@/db";
import { adminSessions, adminUsers, loginAttempts } from "@/db/schema";
import { ADMIN_PATH } from "./format";

const COOKIE = "nochd_session";
const SESSION_DAYS = 7;
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 15 * 60 * 1000;

/* ---------- Password hashing (scrypt, per-user random salt) ---------- */
export function hashPassword(password: string) {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString("hex")}$${key.toString("hex")}`;
}

export function verifyPassword(password: string, stored: string) {
  const [scheme, saltHex, keyHex] = stored.split("$");
  if (scheme !== "scrypt" || !saltHex || !keyHex) return false;
  const expected = Buffer.from(keyHex, "hex");
  const actual = crypto.scryptSync(password, Buffer.from(saltHex, "hex"), expected.length, {
    N: 16384,
    r: 8,
    p: 1,
  });
  return crypto.timingSafeEqual(actual, expected);
}

const sha256 = (v: string) => crypto.createHash("sha256").update(v).digest("hex");

function safeEqual(a: string, b: string) {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

const DUMMY_HASH = hashPassword("dummy-password-for-timing");

/* ---------- Sessions ---------- */
async function isSecureRequest() {
  const h = await headers();
  const proto = h.get("x-forwarded-proto");
  if (proto) return proto.split(",")[0].trim() === "https";
  return process.env.NODE_ENV === "production";
}

export async function createSession(adminId: number) {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400 * 1000);
  await db.insert(adminSessions).values({ adminId, tokenHash: sha256(token), expiresAt });
  await db.delete(adminSessions).where(lt(adminSessions.expiresAt, new Date()));
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: await isSecureRequest(),
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.delete(adminSessions).where(eq(adminSessions.tokenHash, sha256(token)));
  jar.delete(COOKIE);
}

export async function currentTokenHash() {
  const token = (await cookies()).get(COOKIE)?.value;
  return token ? sha256(token) : null;
}

export const getAdmin = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || token.length !== 64) return null;
  const rows = await db
    .select({ id: adminUsers.id, username: adminUsers.username })
    .from(adminSessions)
    .innerJoin(adminUsers, eq(adminUsers.id, adminSessions.adminId))
    .where(and(eq(adminSessions.tokenHash, sha256(token)), gt(adminSessions.expiresAt, new Date())))
    .limit(1);
  return rows[0] ?? null;
});

/** For pages & server actions: redirects to the login screen when unauthenticated. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect(ADMIN_PATH);
  return admin;
}

/** For API route handlers: returns null when unauthenticated (respond 401). */
export async function getAdminForApi() {
  return getAdmin();
}

/* ---------- Login ---------- */
export async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "unknown").trim();
}

export async function attemptLogin(
  username: string,
  password: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const ip = await clientIp();
  const since = new Date(Date.now() - WINDOW_MS);
  const [{ n }] = await db
    .select({ n: count() })
    .from(loginAttempts)
    .where(and(eq(loginAttempts.ip, ip), gt(loginAttempts.createdAt, since)));
  if (n >= MAX_ATTEMPTS) {
    return { ok: false, error: "Too many attempts. Try again in 15 minutes." };
  }

  const fail = async () => {
    await db.insert(loginAttempts).values({ ip });
    await db.delete(loginAttempts).where(lt(loginAttempts.createdAt, new Date(Date.now() - 86400000)));
    return { ok: false as const, error: "Invalid credentials." };
  };

  if (!username || !password || username.length > 100 || password.length > 200) return fail();

  const [{ admins }] = await db.select({ admins: count() }).from(adminUsers);

  // First run: bootstrap the owner account from the ADMIN_PASSWORD environment variable.
  if (admins === 0) {
    const envUser = (process.env.ADMIN_USERNAME || "admin").trim();
    const envPass = process.env.ADMIN_PASSWORD;
    if (!envPass || envPass.length < 8) {
      return { ok: false, error: "Admin is not configured. Set ADMIN_PASSWORD (min. 8 chars) on the server." };
    }
    if (safeEqual(username, envUser) && safeEqual(password, envPass)) {
      const [created] = await db
        .insert(adminUsers)
        .values({ username: envUser, passwordHash: hashPassword(envPass) })
        .onConflictDoNothing()
        .returning({ id: adminUsers.id });
      if (created) {
        await createSession(created.id);
        return { ok: true };
      }
    }
    return fail();
  }

  const [user] = await db.select().from(adminUsers).where(eq(adminUsers.username, username)).limit(1);
  const valid = verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) return fail();

  await db.delete(loginAttempts).where(eq(loginAttempts.ip, ip));
  await createSession(user.id);
  return { ok: true };
}
