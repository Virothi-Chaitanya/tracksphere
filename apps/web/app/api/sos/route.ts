import { NextRequest, NextResponse } from "next/server";
import { logAudit, store } from "@/lib/server-store";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const deviceId = String(body.deviceId || "unknown");
  const note = String(body.note || "SOS alert requested").slice(0, 200);
  const incident = {
    id: `sos-${Date.now()}`,
    deviceId,
    note,
    at: new Date().toISOString(),
    status: "logged_sandbox",
  };
  store.sos.unshift(incident);
  logAudit("Owner", "sos.incident.triggered", `${deviceId} (sandbox)`);
  return NextResponse.json({
    incident,
    disclaimer:
      "SOS incident logged for trusted contacts (sandbox). TrackSphere does not guarantee emergency responder dispatch.",
  });
}
