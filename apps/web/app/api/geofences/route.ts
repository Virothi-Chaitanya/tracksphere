import { NextResponse } from "next/server";
import { DEMO_GEOFENCES } from "@/lib/demo-data";

export async function GET() {
  return NextResponse.json({ mode: "sandbox-demo", geofences: DEMO_GEOFENCES });
}
