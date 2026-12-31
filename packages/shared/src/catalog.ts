import type { AddonDefinition, PlanDefinition, PlanId } from "./types.ts";

export const ANNUAL_DISCOUNT_PERCENT = 0;
export const PREMIUM_TRIAL_DAYS = 0;
export const ALL_FEATURES_FREE = true;

export const PLANS: PlanDefinition[] = [
  {
    id: "free",
    name: "Free (All Features Included)",
    monthlyInr: 0,
    devicesIncluded: 100,
    locationHistoryDays: "custom",
    historyLabel: "User-controlled retention",
    zonesLimit: "custom",
    storageGb: "custom",
    storageLabel: "Full vault access",
    screenShareMinutesPerDay: 120,
    tagline: "Every TrackSphere feature is completely free for families, guardians, clients, and teams.",
    highlighted: true,
    features: [
      "Live GPS sharing & daily timeline (consent-based)",
      "Route replay, trip stops & CSV/JSON exports",
      "Geofences, safe arrival check-ins & SOS alerts",
      "Digital wellbeing, screen time & schedules",
      "Owner-only encrypted calls, SMS, social & file vaults",
      "Approved WebRTC screen sharing, screenshots & A/V help",
      "Manual encrypted clipboard share with auto-expiry",
      "Device health, authorized locate, ring & recovery",
      "Work-hour fleet & admin console (aggregate-only)",
      "Always-free pause, revoke, unpair, export & delete",
    ],
  },
];

// All features are included at zero cost; no paid add-ons are required.
export const ADDONS: AddonDefinition[] = [];

// Safety & privacy controls are always free and cannot be restricted.
export const ALWAYS_FREE_CONTROLS = [
  "pause_sharing",
  "revoke_access",
  "unpair_device",
  "export_data",
  "delete_account",
  "essential_sos",
  "account_recovery",
] as const;

export function getPlanById(_id?: string): PlanDefinition {
  return PLANS[0];
}

export function calculatePlanPrice(_monthlyInr: number, _annual: boolean): number {
  return 0;
}

export function calculateMonthlyEquivalent(_monthlyInr: number, _annual: boolean): number {
  return 0;
}

export function isAddonRedundantForPlan(_addonId: string, _planId: PlanId): boolean {
  return true;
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
