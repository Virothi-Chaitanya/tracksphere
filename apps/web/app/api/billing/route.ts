import { NextResponse } from "next/server";
import { ALL_FEATURES_FREE, PLANS } from "@tracksphere/shared";

export async function GET() {
  return NextResponse.json({
    allFeaturesFree: ALL_FEATURES_FREE,
    pricingRemoved: true,
    totalInr: 0,
    plans: PLANS,
    message: "All TrackSphere features are completely free. No payment or subscription is required.",
  });
}

export async function POST() {
  return NextResponse.json({
    allFeaturesFree: ALL_FEATURES_FREE,
    pricingRemoved: true,
    totalInr: 0,
    message: "TrackSphere is 100% free — all features are unlocked with no payment required.",
  });
}
