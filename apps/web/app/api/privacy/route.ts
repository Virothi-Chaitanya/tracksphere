import { NextRequest, NextResponse } from "next/server";
import { logAudit, store } from "@/lib/server-store";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const scope = String(body.scope || "full_account");
  const entry = {
    id: `del-${Date.now()}`,
    email: "demo@tracksphere.example",
    scope,
    at: new Date().toISOString(),
    status: "queued_sandbox",
  };
  store.deletions.unshift(entry);
  logAudit("Owner", "privacy.deletion.requested", scope);
  return NextResponse.json({ ok: true, request: entry });
}
