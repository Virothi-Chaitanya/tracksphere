import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "tracksphere-web",
    mode: process.env.DATABASE_URL ? "database-configured" : "sandbox-demo",
    timestamp: new Date().toISOString(),
  });
}
