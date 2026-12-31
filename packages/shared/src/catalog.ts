import type { AddonDefinition, PlanDefinition, PlanId } from "./types.ts";

export const ANNUAL_DISCOUNT_PERCENT = 20;
export const PREMIUM_TRIAL_DAYS = 7;

export const PLANS: PlanDefinition[] = [
  {
    id: "free",
    name: "Free",
    monthlyInr: 0,
    devicesIncluded: 1,
    locationHistoryDays: 3,
    historyLabel: "3 days",
    zonesLimit: 2,
    storageGb: 0.1,
    storageLabel: "100 MB",
    screenShareMinutesPerDay: 0,
    tagline: "Essential consent-based sharing and emergency safety.",
    features: [
      "Basic location sharing",
      "Device health dashboard",
      "Contacts backup (VCF)",
      "Google Calendar view",
      "SOS emergency alert",
      "Basic email support",
      "Always-free pause, revoke & delete",
    ],
  },
  {
    id: "basic",
    name: "Basic",
    monthlyInr: 149,
    devicesIncluded: 2,
    locationHistoryDays: 15,
    historyLabel: "15 days",
    zonesLimit: 10,
    storageGb: 1,
    storageLabel: "1 GB",
    screenShareMinutesPerDay: 0,
    tagline: "Everyday safety timelines, alerts, and personal archives.",
    features: [
      "Everything in Free",
      "Live GPS & daily timeline",
      "Battery & offline alerts",
      "Call analytics (owner-imported)",
      "Personal SMS encrypted backup",
      "Social app usage duration",
      "User-selected photo backup",
      "Notification count analytics",
      "Cloud File Explorer",
      "Email support",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    monthlyInr: 349,
    devicesIncluded: 5,
    locationHistoryDays: 90,
    historyLabel: "90 days",
    zonesLimit: 50,
    storageGb: 5,
    storageLabel: "5 GB",
    screenShareMinutesPerDay: 30,
    tagline: "Complete family safety, wellbeing, and approved remote help.",
    highlighted: true,
    features: [
      "Everything in Basic",
      "Route replay & trip stops",
      "Family controls & check-ins",
      "Digital wellbeing & schedules",
      "Opt-in browser usage reports",
      "Personal recording library (owner-only)",
      "Approved screenshot requests",
      "30 screen-sharing min/day (WebRTC)",
      "Two-way audio/video assistance",
      "Manual encrypted clipboard share",
      "Eligible managed device controls",
      "PDF/CSV exports & limited AI insights",
      "Priority support · Ad-free",
    ],
  },
  {
    id: "ultra",
    name: "Ultra",
    monthlyInr: 699,
    devicesIncluded: 10,
    locationHistoryDays: 365,
    historyLabel: "365 days opt-in",
    zonesLimit: 200,
    storageGb: 25,
    storageLabel: "25 GB",
    screenShareMinutesPerDay: 120,
    tagline: "Extended opt-in history, multiple groups, and advanced insights.",
    features: [
      "Everything in Premium",
      "120 screen-sharing min/day",
      "Multiple family groups",
      "Advanced reports & retention rules",
      "Custom multi-channel alert rules",
      "Advanced AI summaries (opt-in)",
      "Premium support",
    ],
  },
  {
    id: "business",
    name: "Business",
    monthlyInr: 1499,
    isStartingPrice: true,
    devicesIncluded: 10,
    locationHistoryDays: "custom",
    historyLabel: "Custom",
    zonesLimit: "custom",
    storageGb: "custom",
    storageLabel: "Custom",
    screenShareMinutesPerDay: 120,
    tagline: "Work-hour fleet maps, Android Enterprise, and audit governance.",
    features: [
      "10 managed seats included",
      "Work-hour fleet tracking & limits",
      "Check-in/out attendance logs",
      "Compliance & policy management",
      "Managed remote support sessions",
      "SAML / OIDC SSO & SCIM-ready",
      "REST API & signed webhooks",
      "Custom branding & dedicated support",
      "Personal archives strictly isolated",
    ],
  },
];

export const ADDONS: AddonDefinition[] = [
  {
    id: "extra-device",
    name: "Extra Device Seat",
    monthlyInr: 79,
    unitLabel: "per device / month",
    eligiblePlans: ["basic", "premium", "ultra", "business"],
    allowanceQuantity: "+1 enrolled device",
    description: "Add another consented personal, family, or company device.",
  },
  {
    id: "storage-10gb",
    name: "10 GB Vault Storage",
    monthlyInr: 99,
    unitLabel: "per month",
    eligiblePlans: ["basic", "premium", "ultra", "business"],
    allowanceQuantity: "+10 GB private encrypted storage",
    description: "Expand encrypted personal photo, video, and document backups.",
  },
  {
    id: "storage-50gb",
    name: "50 GB Vault Storage",
    monthlyInr: 299,
    unitLabel: "per month",
    eligiblePlans: ["basic", "premium", "ultra", "business"],
    allowanceQuantity: "+50 GB private encrypted storage",
    description: "High-capacity archive storage for families and field teams.",
  },
  {
    id: "advanced-ai",
    name: "Advanced AI Insights",
    monthlyInr: 149,
    unitLabel: "per month",
    eligiblePlans: ["basic", "premium"],
    allowanceQuantity: "500 insight queries / month",
    description: "Opt-in weekly summaries and natural-language trip reports (included in Ultra).",
  },
  {
    id: "video-allowance",
    name: "Additional Video Allowance",
    monthlyInr: 99,
    unitLabel: "per month",
    eligiblePlans: ["premium", "ultra", "business"],
    allowanceQuantity: "+60 screen-share min / day",
    description: "Extra WebRTC remote assistance time with mandatory device approval.",
  },
  {
    id: "extended-history",
    name: "Extended History",
    monthlyInr: 99,
    unitLabel: "per month",
    eligiblePlans: ["basic", "premium"],
    allowanceQuantity: "Up to 365 days opt-in retention",
    description: "Opt-in longer location and trip history with auto-expiry (included in Ultra).",
  },
  {
    id: "business-api",
    name: "Business API Access",
    monthlyInr: 499,
    unitLabel: "per month",
    eligiblePlans: ["ultra", "business"],
    allowanceQuantity: "100,000 API calls / month + webhooks",
    description: "Programmatic device health, attendance, and signed webhook delivery.",
  },
  {
    id: "white-label",
    name: "White-Label Service",
    monthlyInr: 4999,
    unitLabel: "per month",
    eligiblePlans: ["business"],
    allowanceQuantity: "Custom domain, logo & email sender",
    description: "Enterprise branding package for MSPs and large organizations.",
  },
];

// Safety & privacy controls are never paywalled on any plan.
export const ALWAYS_FREE_CONTROLS = [
  "pause_sharing",
  "revoke_access",
  "unpair_device",
  "export_data",
  "delete_account",
  "essential_sos",
  "account_recovery",
] as const;

export function getPlanById(id: string): PlanDefinition {
  return PLANS.find((p) => p.id === id) ?? PLANS[0];
}

export function calculatePlanPrice(monthlyInr: number, annual: boolean): number {
  if (!annual) return monthlyInr;
  return Math.round((monthlyInr * 12 * (100 - ANNUAL_DISCOUNT_PERCENT)) / 100);
}

export function calculateMonthlyEquivalent(monthlyInr: number, annual: boolean): number {
  if (!annual) return monthlyInr;
  return Math.round((monthlyInr * (100 - ANNUAL_DISCOUNT_PERCENT)) / 100);
}

export function isAddonRedundantForPlan(addonId: string, planId: PlanId): boolean {
  if (addonId === "advanced-ai" && planId === "ultra") return true;
  if (addonId === "extended-history" && planId === "ultra") return true;
  return false;
}

export function canRevokeOrPause(control: string): boolean {
  return (ALWAYS_FREE_CONTROLS as readonly string[]).includes(control);
}

export function isPairingCodeValid(code: string, expiresAtIso: string, nowMs = Date.now()): boolean {
  if (!/^\d{6}$/.test(code.trim())) return false;
  const expires = Date.parse(expiresAtIso);
  if (Number.isNaN(expires)) return false;
  return expires > nowMs;
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
