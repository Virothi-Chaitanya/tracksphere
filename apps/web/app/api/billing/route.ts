import { NextRequest, NextResponse } from "next/server";
import { ADDONS, PLANS, calculatePlanPrice, getPlanById, isAddonRedundantForPlan } from "@tracksphere/shared";

export async function GET() {
  return NextResponse.json({
    currency: "INR",
    mode: process.env.RAZORPAY_KEY_SECRET || process.env.STRIPE_SECRET_KEY ? "provider-configured" : "sandbox",
    plans: PLANS,
    addons: ADDONS,
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const plan = getPlanById(String(body.planId || "free"));
  const annual = Boolean(body.annual);
  const requestedAddons: string[] = Array.isArray(body.addons) ? body.addons.map(String) : [];

  const appliedAddons = ADDONS.filter(
    (a) => requestedAddons.includes(a.id) && a.eligiblePlans.includes(plan.id) && !isAddonRedundantForPlan(a.id, plan.id)
  );
  const monthlySubtotal = plan.monthlyInr + appliedAddons.reduce((s, a) => s + a.monthlyInr, 0);
  const totalInr = calculatePlanPrice(monthlySubtotal, annual);

  return NextResponse.json({
    mode: "sandbox",
    planId: plan.id,
    annual,
    appliedAddons: appliedAddons.map((a) => a.id),
    monthlySubtotal,
    totalInr,
    message: `Server-verified sandbox quote: ₹${totalInr.toLocaleString("en-IN")} (${annual ? "annual, 20% off" : "monthly"}). No live payment processed.`,
  });
}
