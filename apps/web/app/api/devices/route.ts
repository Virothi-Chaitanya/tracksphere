import { randomBytes, randomInt } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isPairingCodeValid } from "@tracksphere/shared";
import { logAudit, store } from "@/lib/server-store";

export async function GET() {
  const devices = Array.from(store.devices.values()).map((d) =>
    d.sharingPaused || d.sharingRevoked ? { ...d, location: null } : d
  );
  return NextResponse.json({ mode: "sandbox-demo", devices });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const action = String(body.action || "");

  if (action === "create_pairing_code") {
    const code = String(randomInt(100000, 999999));
    const token = randomBytes(16).toString("hex");
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    const label = String(body.label || "Family Android Device").slice(0, 60);
    store.pairing.set(code, {
      code,
      token,
      ownerEmail: "demo@tracksphere.example",
      label,
      expiresAt,
      consumed: false,
    });
    logAudit("Owner", "device.pairing_code.created", `${label} (expires in 10 min)`);
    return NextResponse.json({ pairingCode: code, expiresAt, singleUse: true });
  }

  if (action === "redeem_pairing_code") {
    const code = String(body.pairingCode || "").trim();
    const grant = store.pairing.get(code);
    if (!grant || grant.consumed || !isPairingCodeValid(code, grant.expiresAt)) {
      return NextResponse.json({ error: "Pairing code is invalid, already used, or expired." }, { status: 400 });
    }
    grant.consumed = true;
    logAudit("Android Companion", "device.pairing_code.redeemed", grant.label);
    return NextResponse.json({ ok: true, label: grant.label });
  }

  const deviceId = String(body.deviceId || "");
  const device = store.devices.get(deviceId);
  if (!device) {
    return NextResponse.json({ error: "Device not found." }, { status: 404 });
  }

  if (action === "pause") {
    device.sharingPaused = true;
    device.freshness = "paused";
    logAudit("Owner", "device.sharing.paused", device.name);
    return NextResponse.json({ device: { ...device, location: null }, message: `${device.name} paused. Location hidden immediately.` });
  }

  if (action === "resume") {
    if (device.sharingRevoked) {
      return NextResponse.json({ error: "Revoked device must be re-paired with fresh consent on the phone." }, { status: 403 });
    }
    device.sharingPaused = false;
    device.freshness = "live";
    logAudit("Owner", "device.sharing.resumed", device.name);
    return NextResponse.json({ device, message: `${device.name} resumed sharing.` });
  }

  if (action === "revoke") {
    device.sharingRevoked = true;
    device.sharingPaused = true;
    device.freshness = "unavailable";
    logAudit("Owner", "device.sharing.revoked", device.name);
    return NextResponse.json({ device: { ...device, location: null }, message: `${device.name} revoked. Active grants terminated immediately.` });
  }

  return NextResponse.json({ error: "Unsupported device action." }, { status: 400 });
}
