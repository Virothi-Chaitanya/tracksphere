export type CapabilityState =
  | "available"
  | "active"
  | "permission_required"
  | "device_approval_required"
  | "upgrade_required"
  | "unsupported_version"
  | "managed_device_required"
  | "offline"
  | "disabled_by_owner"
  | "unavailable";

export type RoleScope =
  | "personal"
  | "family_member"
  | "guardian"
  | "support_agent"
  | "org_manager"
  | "org_admin"
  | "platform_admin";

export type FreshnessState = "live" | "delayed" | "last_known" | "paused" | "unavailable";

export type PlanId = "free" | "basic" | "premium" | "ultra" | "business";

export interface PlanDefinition {
  id: PlanId;
  name: string;
  monthlyInr: number;
  isStartingPrice?: boolean;
  devicesIncluded: number;
  locationHistoryDays: number | "custom";
  historyLabel: string;
  zonesLimit: number | "custom";
  storageGb: number | "custom";
  storageLabel: string;
  screenShareMinutesPerDay: number;
  tagline: string;
  features: string[];
  highlighted?: boolean;
}

export interface AddonDefinition {
  id: string;
  name: string;
  monthlyInr: number;
  unitLabel: string;
  eligiblePlans: PlanId[];
  allowanceQuantity: string;
  description: string;
}

export interface CompatibilityItem {
  id: string;
  capability: string;
  module: string;
  minAndroid: string;
  enrollmentMode: "Standard App" | "Owner Archive Import" | "Google OAuth" | "Opt-in Extension" | "Android Enterprise (Managed)";
  permissions: string[];
  state: CapabilityState;
  providerApproval: string;
  limitation: string;
  alternative: string;
}

export interface DeviceRecord {
  id: string;
  name: string;
  ownerName: string;
  roleScope: RoleScope;
  manufacturer: string;
  model: string;
  osVersion: string;
  securityPatch: string;
  appVersion: string;
  batteryPct: number;
  charging: boolean;
  storageFreeGb: number;
  storageTotalGb: number;
  networkType: "5G" | "4G LTE" | "Wi-Fi" | "Offline";
  gpsAvailable: boolean;
  enrolledAt: string;
  lastSyncAt: string;
  lastSyncLabel: string;
  freshness: FreshnessState;
  sharingPaused: boolean;
  sharingRevoked: boolean;
  sharingUntil: string;
  sharingRecipients: string[];
  managedDevice: boolean;
  workHoursOnly: boolean;
  location: {
    lat: number;
    lng: number;
    mapX: number;
    mapY: number;
    accuracyMeters: number;
    address: string;
    speedKmh: number;
    approximate: boolean;
    placeLabel: string;
  } | null;
  permissions: {
    location: "precise" | "approximate" | "denied";
    backgroundLocation: boolean;
    notifications: boolean;
    usageStats: boolean;
    screenShareConsent: "prompt_each_session" | "disabled";
    mediaBackup: boolean;
  };
  dailyDistanceKm: number;
  screenTimeMinutes: number;
}
