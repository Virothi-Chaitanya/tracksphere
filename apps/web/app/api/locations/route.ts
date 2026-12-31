import { NextRequest, NextResponse } from "next/server";
import { logAudit, store } from "@/lib/server-store";

export async function GET(req: NextRequest) {
  const deviceId = req.nextUrl.searchParams.get("deviceId");
  if (!deviceId) {
    return NextResponse.json({ error: "deviceId is required." }, { status: 400 });
  }
  const device = store.devices.get(deviceId);
  if (!device) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (device.sharingPaused || device.sharingRevoked) {
    return NextResponse.json({ deviceId, freshness: device.sharingRevoked ? "unavailable" : "paused", location: null });
  }
  return NextResponse.json({ deviceId, freshness: device.freshness, location: device.location });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const deviceId = String(body.deviceId || "");
  const device = store.devices.get(deviceId);
  if (!device) return NextResponse.json({ error: "Device not found." }, { status: 404 });

  // Reject telemetry collected or sent during pause/revocation.
  if (device.sharingPaused || device.sharingRevoked) {
    return NextResponse.json({ error: "Device sharing is paused or revoked. Telemetry rejected." }, { status: 403 });
  }

  const lat = Number(body.lat);
  const lng = Number(body.lng);
  const accuracyMeters = Number(body.accuracyMeters ?? 25);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return NextResponse.json({ error: "Invalid coordinates." }, { status: 400 });
  }

  device.location = {
    ...(device.location ?? { mapX: 50, mapY: 40, address: "Updated test fix", speedKmh: 0, approximate: false, placeLabel: "Live Fix" }),
    lat,
    lng,
    accuracyMeters,
  };
  device.lastSyncAt = new Date().toISOString();
  device.lastSyncLabel = "Just now";
  device.freshness = "live";
  logAudit("Android Companion", "location.sample.accepted", `${device.name} (±${accuracyMeters}m)`);
  return NextResponse.json({ ok: true, freshness: "live" });
}
