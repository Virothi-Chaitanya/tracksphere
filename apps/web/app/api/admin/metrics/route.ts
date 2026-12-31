import { NextResponse } from "next/server";
import { store } from "@/lib/server-store";

// Aggregate-only metrics. Never exposes customer GPS coordinates or private archives.
export async function GET() {
  const all = Array.from(store.devices.values());
  const activeDevices = all.filter((d) => !d.sharingPaused && !d.sharingRevoked).length;
  const pausedDevices = all.length - activeDevices;
  const pendingPairingCodes = Array.from(store.pairing.values()).filter((p) => !p.consumed).length;

  return NextResponse.json({
    note: "Aggregate-only sandbox metrics. Zero customer coordinates or personal content exposed.",
    registeredUsers: store.users.size,
    activeDevices,
    pausedDevices,
    pendingPairingCodes,
    sosIncidents: store.sos.length,
    deletionRequests: store.deletions.length,
    mrrInrSample: 18450,
    arrInrSample: 221400,
    churnPctSample: 1.8,
    recentAudit: store.audit.slice(0, 20),
  });
}
