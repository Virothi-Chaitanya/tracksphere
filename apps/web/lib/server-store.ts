import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { DeviceRecord } from "@tracksphere/shared";
import { DEMO_DEVICES } from "./demo-data";

export interface StoredUser {
  id: string;
  email: string;
  fullName: string;
  passwordHash: string;
  role: "personal" | "guardian" | "org_admin" | "platform_admin";
  mfaEnabled: boolean;
  createdAt: string;
}

export interface PairingGrant {
  code: string;
  token: string;
  ownerEmail: string;
  label: string;
  expiresAt: string;
  consumed: boolean;
}

export interface ConsentAuditItem {
  id: string;
  actor: string;
  action: string;
  target: string;
  at: string;
}

export type ApprovalRequestType =
  | "screen_share"
  | "screenshot_request"
  | "audio_video"
  | "ring_locate"
  | "check_in_request";

export interface ApprovalRequest {
  id: string;
  deviceId: string;
  deviceName: string;
  type: ApprovalRequestType;
  requestedBy: string;
  note: string;
  status: "pending" | "approved" | "denied" | "stopped";
  createdAt: string;
  respondedAt?: string;
}

export interface CheckInItem {
  id: string;
  deviceId: string;
  deviceName: string;
  status: "safe" | "delayed" | "help";
  note: string;
  at: string;
}

const SESSION_COOKIE = "ts_preview_session";
const secret = process.env.TRACKSPHERE_SESSION_SECRET || "dev-ephemeral-tracksphere-secret-change-in-prod";

interface GlobalStore {
  users: Map<string, StoredUser>;
  devices: Map<string, DeviceRecord>;
  pairing: Map<string, PairingGrant>;
  audit: ConsentAuditItem[];
  sos: { id: string; deviceId: string; note: string; at: string; status: string }[];
  deletions: { id: string; email: string; scope: string; at: string; status: string }[];
  requests: ApprovalRequest[];
  checkIns: CheckInItem[];
}

const globalRef = globalThis as unknown as { __tsStore?: GlobalStore };

function initStore(): GlobalStore {
  if (globalRef.__tsStore) return globalRef.__tsStore;
  const devices = new Map<string, DeviceRecord>();
  for (const d of DEMO_DEVICES) {
    devices.set(d.id, structuredClone(d));
  }
  const users = new Map<string, StoredUser>();
  const demoSalt = "tracksphere_demo_salt";
  const demoHash = `${demoSalt}:${scryptSync("TrackSphereDemo!2026", demoSalt, 32).toString("hex")}`;
  users.set("demo@tracksphere.example", {
    id: "usr-demo-owner",
    email: "demo@tracksphere.example",
    fullName: "Ananya Rao (Demo Owner)",
    passwordHash: demoHash,
    role: "personal",
    mfaEnabled: true,
    createdAt: "2026-10-01T00:00:00Z",
  });
  globalRef.__tsStore = {
    users,
    devices,
    pairing: new Map(),
    audit: [
      { id: "init-1", actor: "System", action: "sandbox.initialized", target: "Demo dataset loaded (All features free)", at: new Date().toISOString() },
    ],
    sos: [],
    deletions: [],
    requests: [
      {
        id: "req-demo-1",
        deviceId: "dev-aarav",
        deviceName: "Aarav's Pixel 8a",
        type: "check_in_request",
        requestedBy: "Parent / Admin Console",
        note: "Let us know once you reach school safely.",
        status: "pending",
        createdAt: new Date(Date.now() - 1000 * 60 * 6).toISOString(),
      },
    ],
    checkIns: [
      {
        id: "chk-demo-1",
        deviceId: "dev-kabir",
        deviceName: "Kabir's Galaxy S24",
        status: "safe",
        note: "Reached Home — Koramangala safely.",
        at: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
      },
    ],
  };
  return globalRef.__tsStore;
}

export const store = initStore();
export const SESSION_COOKIE_NAME = SESSION_COOKIE;

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const key = scryptSync(password, salt, 32).toString("hex");
  return `${salt}:${key}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, expectedHex] = stored.split(":");
  if (!salt || !expectedHex) return false;
  const derived = scryptSync(password, salt, 32);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}

export function signSession(payload: { email: string; role: string; fullName: string }): string {
  const data = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 1000 * 60 * 60 * 24 })).toString("base64url");
  const sig = createHmac("sha256", secret).update(data).digest("base64url");
  return `${data}.${sig}`;
}

export function verifySession(token: string | undefined): { email: string; role: string; fullName: string; exp: number } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expectedSig = createHmac("sha256", secret).update(data).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    if (typeof parsed.exp !== "number" || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function logAudit(actor: string, action: string, target: string) {
  store.audit.unshift({
    id: `au-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    actor,
    action,
    target,
    at: new Date().toISOString(),
  });
  if (store.audit.length > 200) store.audit.pop();
}
