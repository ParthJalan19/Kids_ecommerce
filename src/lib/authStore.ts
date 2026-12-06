import crypto from "crypto";
import fs from "fs";
import path from "path";
import { getMongoDb } from "./mongodb";

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "customer" | "admin";
  passwordHash: string;
  createdAt: string;
  savedAddress?: {
    addressLine1: string;
    landmark?: string;
    city: string;
    state: string;
    pincode: string;
  };
}

export type PublicUser = Omit<UserAccount, "passwordHash">;

const DATA_DIR = path.join(process.cwd(), "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const SESSION_SECRET =
  process.env.SESSION_SECRET || "aaroha_luxury_kids_session_secret_2026";

export const SESSION_COOKIE_NAME = "aaroha_session";

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function defaultAdminUser(): UserAccount {
  const email = (process.env.ADMIN_EMAIL || "admin@aarohakids.in").toLowerCase();
  const pass = process.env.ADMIN_PASSWORD || "Aaroha@2026";
  return {
    id: "usr-admin-001",
    name: "Aaroha Founder (Admin)",
    email,
    phone: "9829044112",
    role: "admin",
    passwordHash: hashPassword(pass),
    createdAt: "2026-01-01T00:00:00.000Z",
    savedAddress: {
      addressLine1: "18, Khan Market Studio & Bandra West",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400050",
    },
  };
}

function readLocalUsers(): UserAccount[] {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(USERS_FILE)) {
      const seed = [defaultAdminUser()];
      fs.writeFileSync(USERS_FILE, JSON.stringify(seed, null, 2), "utf-8");
      return seed;
    }
    const parsed = JSON.parse(fs.readFileSync(USERS_FILE, "utf-8"));
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // ignore read-only FS
  }
  return [defaultAdminUser()];
}

function writeLocalUsers(users: UserAccount[]) {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf-8");
  } catch {
    // ignore read-only FS
  }
}

async function ensureAdminInMongo() {
  const db = await getMongoDb();
  if (!db) return null;
  const col = db.collection<UserAccount>("users");
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@aarohakids.in").toLowerCase();
  const exists = await col.findOne({ email: adminEmail });
  if (!exists) {
    await col.insertOne(defaultAdminUser());
  }
  return col;
}

export async function readUsers(): Promise<UserAccount[]> {
  const col = await ensureAdminInMongo();
  if (col) {
    const docs = await col
      .find({}, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .toArray();
    return docs as unknown as UserAccount[];
  }
  return readLocalUsers();
}

export async function createUser(user: UserAccount): Promise<UserAccount> {
  const col = await ensureAdminInMongo();
  if (col) {
    await col.insertOne({ ...user });
    return user;
  }
  const existing = readLocalUsers();
  writeLocalUsers([user, ...existing]);
  return user;
}

export async function updateUserById(
  id: string,
  patch: Partial<Pick<UserAccount, "name" | "phone" | "savedAddress">>
): Promise<UserAccount | null> {
  const col = await ensureAdminInMongo();
  if (col) {
    await col.updateOne({ id }, { $set: patch });
    const doc = await col.findOne({ id }, { projection: { _id: 0 } });
    return (doc as unknown as UserAccount) || null;
  }
  const users = readLocalUsers();
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return null;
  users[idx] = { ...users[idx], ...patch };
  writeLocalUsers(users);
  return users[idx];
}

export async function findUserByEmail(
  email: string
): Promise<UserAccount | undefined> {
  const normalized = email.trim().toLowerCase();
  const col = await ensureAdminInMongo();
  if (col) {
    const doc = await col.findOne(
      { email: normalized },
      { projection: { _id: 0 } }
    );
    return (doc as unknown as UserAccount) || undefined;
  }
  return readLocalUsers().find((u) => u.email.toLowerCase() === normalized);
}

export async function findUserById(
  id: string
): Promise<UserAccount | undefined> {
  const col = await ensureAdminInMongo();
  if (col) {
    const doc = await col.findOne({ id }, { projection: { _id: 0 } });
    return (doc as unknown as UserAccount) || undefined;
  }
  return readLocalUsers().find((u) => u.id === id);
}

export function toPublicUser(u: UserAccount): PublicUser {
  const { passwordHash: _, ...rest } = u;
  void _;
  return rest;
}

export function createSessionToken(user: PublicUser): string {
  const payload = Buffer.from(
    JSON.stringify({
      id: user.id,
      email: user.email,
      role: user.role,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 14,
    })
  ).toString("base64url");

  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");

  return `${payload}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined
): { id: string; email: string; role: "customer" | "admin" } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  if (sig !== expected) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8"));
    if (!data.exp || Date.now() > data.exp) return null;
    return { id: data.id, email: data.email, role: data.role };
  } catch {
    return null;
  }
}
