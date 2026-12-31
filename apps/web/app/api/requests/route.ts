import { NextRequest, NextResponse } from "next/server";
import { logAudit, store, type ApprovalRequestType } from "@/lib/server-store";

const VALID_TYPES = new Set<ApprovalRequestType>([
  "screen_share",
  "screenshot_request",
  "audio_video",
  "ring_locate",
  "check_in_request",
]);

export async function GET(req: NextRequest) {
  const deviceId = req.nextUrl.searchParams.get("deviceId");
  const requests = deviceId
    ? store.requests.filter((r) => r.deviceId === deviceId)
    : store.requests;
  const checkIns = deviceId
    ? store.checkIns.filter((c) => c.deviceId === deviceId)
    : store.checkIns;
  return NextResponse.json({
    requests: requests.slice(0, 30),
    checkIns: checkIns.slice(0, 30),
    sos: store.sos.slice(0, 20),
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const action = String(body.action || "");

  if (action === "create_request") {
    const deviceId = String(body.deviceId || "");
    const type = String(body.type || "") as ApprovalRequestType;
    const device = store.devices.get(deviceId);
    if (!device) return NextResponse.json({ error: "Device not found." }, { status: 404 });
    if (!VALID_TYPES.has(type)) return NextResponse.json({ error: "Invalid request type." }, { status: 400 });

    const note = String(body.note || "Fresh local approval required on device.").slice(0, 200);
    const entry = {
      id: `req-${Date.now()}`,
      deviceId,
      deviceName: device.name,
      type,
      requestedBy: String(body.requestedBy || "Parent / Admin Console").slice(0, 60),
      note,
      status: "pending" as const,
      createdAt: new Date().toISOString(),
    };
    store.requests.unshift(entry);
    logAudit("Parent / Admin", `request.${type}.sent`, `${device.name} (awaiting consent)`);
    return NextResponse.json({ ok: true, request: entry, message: `Prompt sent to ${device.name}. Awaiting approval on device.` });
  }

  if (action === "respond_request") {
    const requestId = String(body.requestId || "");
    const decision = String(body.decision || "");
    const entry = store.requests.find((r) => r.id === requestId);
    if (!entry) return NextResponse.json({ error: "Request not found." }, { status: 404 });
    if (decision !== "approved" && decision !== "denied" && decision !== "stopped") {
      return NextResponse.json({ error: "Decision must be approved, denied, or stopped." }, { status: 400 });
    }
    entry.status = decision;
    entry.respondedAt = new Date().toISOString();
    logAudit("Child / Client Device", `request.${entry.type}.${decision}`, entry.deviceName);
    return NextResponse.json({ ok: true, request: entry });
  }

  if (action === "send_checkin") {
    const deviceId = String(body.deviceId || "");
    const device = store.devices.get(deviceId);
    if (!device) return NextResponse.json({ error: "Device not found." }, { status: 404 });
    const rawStatus = String(body.status || "safe");
    const status = rawStatus === "delayed" || rawStatus === "help" ? rawStatus : "safe";
    const note = String(body.note || "Arrived safely.").slice(0, 200);
    const item = {
      id: `chk-${Date.now()}`,
      deviceId,
      deviceName: device.name,
      status: status as "safe" | "delayed" | "help",
      note,
      at: new Date().toISOString(),
    };
    store.checkIns.unshift(item);
    logAudit("Child / Client Device", `checkin.${status}`, device.name);
    return NextResponse.json({ ok: true, checkIn: item });
  }

  return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
}
