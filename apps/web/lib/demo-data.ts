import type { DeviceRecord } from "@tracksphere/shared";

// Clearly labeled fictional demo dataset. Never represents real people or live telemetry.
export const DEMO_DEVICES: DeviceRecord[] = [
  {
    id: "dev-ananya",
    name: "Ananya's Pixel 9",
    ownerName: "Ananya Rao (Demo)",
    roleScope: "family_member",
    manufacturer: "Google",
    model: "Pixel 9",
    osVersion: "Android 15",
    securityPatch: "2026-12-01",
    appVersion: "1.4.0",
    batteryPct: 86,
    charging: false,
    storageFreeGb: 74.2,
    storageTotalGb: 128,
    networkType: "5G",
    gpsAvailable: true,
    enrolledAt: "2026-10-12T08:15:00Z",
    lastSyncAt: "2026-12-31T12:22:00Z",
    lastSyncLabel: "Just now",
    freshness: "live",
    sharingPaused: false,
    sharingRevoked: false,
    sharingUntil: "Until paused by owner",
    sharingRecipients: ["Rao Family Circle (Location + SOS)"],
    managedDevice: false,
    workHoursOnly: false,
    location: {
      lat: 12.9716,
      lng: 77.5946,
      mapX: 34,
      mapY: 38,
      accuracyMeters: 12,
      address: "MG Road Metro Corridor, Bengaluru (Demo)",
      speedKmh: 0,
      approximate: false,
      placeLabel: "Indiranagar Studio",
    },
    permissions: {
      location: "precise",
      backgroundLocation: true,
      notifications: true,
      usageStats: true,
      screenShareConsent: "prompt_each_session",
      mediaBackup: true,
    },
    dailyDistanceKm: 14.6,
    screenTimeMinutes: 192,
  },
  {
    id: "dev-kabir",
    name: "Kabir's Galaxy S24",
    ownerName: "Kabir Rao (Demo)",
    roleScope: "guardian",
    manufacturer: "Samsung",
    model: "Galaxy S24",
    osVersion: "Android 15",
    securityPatch: "2026-11-01",
    appVersion: "1.4.0",
    batteryPct: 61,
    charging: false,
    storageFreeGb: 142.8,
    storageTotalGb: 256,
    networkType: "Wi-Fi",
    gpsAvailable: true,
    enrolledAt: "2026-09-20T10:00:00Z",
    lastSyncAt: "2026-12-31T12:19:00Z",
    lastSyncLabel: "3 min ago",
    freshness: "live",
    sharingPaused: false,
    sharingRevoked: false,
    sharingUntil: "Until paused by owner",
    sharingRecipients: ["Rao Family Circle (Location + Health)"],
    managedDevice: false,
    workHoursOnly: false,
    location: {
      lat: 12.9352,
      lng: 77.6245,
      mapX: 66,
      mapY: 56,
      accuracyMeters: 18,
      address: "Koramangala 4th Block, Bengaluru (Demo)",
      speedKmh: 0,
      approximate: false,
      placeLabel: "Home",
    },
    permissions: {
      location: "precise",
      backgroundLocation: true,
      notifications: true,
      usageStats: true,
      screenShareConsent: "prompt_each_session",
      mediaBackup: true,
    },
    dailyDistanceKm: 8.2,
    screenTimeMinutes: 148,
  },
  {
    id: "dev-aarav",
    name: "Aarav's Pixel 8a",
    ownerName: "Aarav Rao (Demo, Supervised)",
    roleScope: "family_member",
    manufacturer: "Google",
    model: "Pixel 8a",
    osVersion: "Android 14",
    securityPatch: "2026-11-01",
    appVersion: "1.3.9",
    batteryPct: 24,
    charging: false,
    storageFreeGb: 39.5,
    storageTotalGb: 128,
    networkType: "4G LTE",
    gpsAvailable: true,
    enrolledAt: "2026-11-02T14:30:00Z",
    lastSyncAt: "2026-12-31T12:08:00Z",
    lastSyncLabel: "14 min ago",
    freshness: "delayed",
    sharingPaused: false,
    sharingRevoked: false,
    sharingUntil: "Guardian supervision schedule",
    sharingRecipients: ["Ananya Rao (Guardian)", "Kabir Rao (Guardian)"],
    managedDevice: true,
    workHoursOnly: false,
    location: {
      lat: 12.9592,
      lng: 77.6974,
      mapX: 74,
      mapY: 26,
      accuracyMeters: 45,
      address: "Greenfield Public School, East Wing (Demo)",
      speedKmh: 0,
      approximate: false,
      placeLabel: "School",
    },
    permissions: {
      location: "precise",
      backgroundLocation: true,
      notifications: true,
      usageStats: true,
      screenShareConsent: "prompt_each_session",
      mediaBackup: false,
    },
    dailyDistanceKm: 5.4,
    screenTimeMinutes: 105,
  },
  {
    id: "dev-fleet-01",
    name: "Field Van #04 (Managed)",
    ownerName: "Vikram Nair · Logistics (Demo)",
    roleScope: "org_manager",
    manufacturer: "OnePlus",
    model: "Nord CE4",
    osVersion: "Android 14",
    securityPatch: "2026-10-01",
    appVersion: "1.4.0",
    batteryPct: 93,
    charging: true,
    storageFreeGb: 91.0,
    storageTotalGb: 128,
    networkType: "5G",
    gpsAvailable: true,
    enrolledAt: "2026-08-05T09:00:00Z",
    lastSyncAt: "2026-12-31T12:18:00Z",
    lastSyncLabel: "4 min ago",
    freshness: "last_known",
    sharingPaused: false,
    sharingRevoked: false,
    sharingUntil: "Work hours only (09:00–18:00 IST)",
    sharingRecipients: ["Ops Dispatch Team (Work Profile)"],
    managedDevice: true,
    workHoursOnly: true,
    location: {
      lat: 12.9815,
      lng: 77.6408,
      mapX: 52,
      mapY: 24,
      accuracyMeters: 22,
      address: "Outer Ring Depot, Bengaluru (Demo)",
      speedKmh: 28,
      approximate: false,
      placeLabel: "Office Depot",
    },
    permissions: {
      location: "precise",
      backgroundLocation: true,
      notifications: true,
      usageStats: false,
      screenShareConsent: "prompt_each_session",
      mediaBackup: false,
    },
    dailyDistanceKm: 41.3,
    screenTimeMinutes: 64,
  },
];

export interface GeofenceItem {
  id: string;
  label: string;
  type: "home" | "school" | "office" | "custom";
  shape: "circle" | "polygon";
  radiusMeters: number;
  schedule: string;
  mapX: number;
  mapY: number;
  devicesCount: number;
  alertsEnabled: boolean;
}

export const DEMO_GEOFENCES: GeofenceItem[] = [
  { id: "gf-home", label: "Home — Koramangala", type: "home", shape: "circle", radiusMeters: 200, schedule: "Always active", mapX: 66, mapY: 56, devicesCount: 3, alertsEnabled: true },
  { id: "gf-school", label: "Greenfield School", type: "school", shape: "polygon", radiusMeters: 250, schedule: "Mon–Fri · 07:30–16:00", mapX: 74, mapY: 26, devicesCount: 1, alertsEnabled: true },
  { id: "gf-office", label: "Office Depot", type: "office", shape: "circle", radiusMeters: 300, schedule: "Mon–Sat · 09:00–18:00", mapX: 52, mapY: 24, devicesCount: 1, alertsEnabled: true },
  { id: "gf-studio", label: "Indiranagar Studio", type: "custom", shape: "circle", radiusMeters: 150, schedule: "Weekdays", mapX: 34, mapY: 38, devicesCount: 1, alertsEnabled: false },
];

export const DEMO_ROUTE_POINTS = [
  { time: "08:05", place: "Home (Koramangala)", x: 66, y: 56, km: 0, note: "Departed" },
  { time: "08:28", place: "Silk Board Flyover", x: 52, y: 66, km: 3.8, note: "En route · 22 km/h" },
  { time: "08:47", place: "Domlur Signal", x: 43, y: 47, km: 9.1, note: "Traffic stop (4 min)" },
  { time: "09:12", place: "Indiranagar Studio", x: 34, y: 38, km: 14.6, note: "Arrived · Safe check-in" },
];

export const DEMO_SCREEN_TIME_WEEK = [
  { day: "Mon", minutes: 165, study: 45 },
  { day: "Tue", minutes: 142, study: 60 },
  { day: "Wed", minutes: 188, study: 38 },
  { day: "Thu", minutes: 151, study: 52 },
  { day: "Fri", minutes: 210, study: 30 },
  { day: "Sat", minutes: 235, study: 20 },
  { day: "Sun", minutes: 192, study: 35 },
];

export const DEMO_APP_USAGE = [
  { name: "Maps & Transit", category: "Navigation", minutes: 44, launches: 12 },
  { name: "WhatsApp", category: "Social (usage only)", minutes: 38, launches: 24 },
  { name: "Instagram", category: "Social (usage only)", minutes: 27, launches: 14 },
  { name: "YouTube", category: "Media", minutes: 31, launches: 8 },
  { name: "Gmail", category: "Productivity (OAuth)", minutes: 18, launches: 9 },
  { name: "Telegram", category: "Social (usage only)", minutes: 12, launches: 6 },
  { name: "Khan Academy", category: "Education", minutes: 22, launches: 3 },
];

export const DEMO_CALL_ARCHIVE = [
  { id: "c1", contact: "Kabir Rao", type: "incoming", durationSec: 184, date: "2026-12-31 10:14", source: "Owner CSV Import" },
  { id: "c2", contact: "Greenfield Office", type: "outgoing", durationSec: 92, date: "2026-12-31 09:05", source: "Owner CSV Import" },
  { id: "c3", contact: "Clinic Reception", type: "missed", durationSec: 0, date: "2026-12-30 18:42", source: "Owner CSV Import" },
  { id: "c4", contact: "Meera Iyer", type: "incoming", durationSec: 310, date: "2026-12-30 14:21", source: "Owner CSV Import" },
];

export const DEMO_SMS_ARCHIVE = [
  { id: "s1", sender: "Family Bank (Redacted)", snippet: "Monthly statement ready — OTPs & PINs excluded automatically.", date: "2026-12-31 08:30", encrypted: true },
  { id: "s2", sender: "Metro Transit", snippet: "Smart card recharge confirmed for ₹500.", date: "2026-12-30 19:15", encrypted: true },
  { id: "s3", sender: "School Notice", snippet: "Winter sports day begins at 09:00 AM on Friday.", date: "2026-12-29 11:02", encrypted: true },
];

export const DEMO_SOCIAL_SECTIONS = [
  { id: "whatsapp", name: "WhatsApp", minutesToday: 38, launches: 24, mode: "Usage stats + owner ZIP import", connected: false },
  { id: "facebook", name: "Facebook", minutesToday: 8, launches: 3, mode: "Usage stats + owner archive import", connected: false },
  { id: "messenger", name: "Messenger", minutesToday: 6, launches: 4, mode: "Usage stats only", connected: false },
  { id: "instagram", name: "Instagram", minutesToday: 27, launches: 14, mode: "Usage stats + owner JSON import", connected: false },
  { id: "snapchat", name: "Snapchat", minutesToday: 5, launches: 2, mode: "Usage stats only", connected: false },
  { id: "telegram", name: "Telegram", minutesToday: 12, launches: 6, mode: "Usage stats + owner export import", connected: false },
  { id: "gmail", name: "Gmail", minutesToday: 18, launches: 9, mode: "Official Google OAuth (minimal scope)", connected: true },
];

export const DEMO_FILES = [
  { id: "f1", name: "Medical_Insurance_2026.pdf", folder: "Documents", size: "1.4 MB", version: "v2", updated: "2026-12-28" },
  { id: "f2", name: "School_Calendar_Term2.pdf", folder: "Family", size: "640 KB", version: "v1", updated: "2026-12-24" },
  { id: "f3", name: "Home_Wifi_Setup_Note.txt", folder: "Notes", size: "4 KB", version: "v3", updated: "2026-12-20" },
  { id: "f4", name: "Family_Trip_Itinerary.csv", folder: "Trips", size: "18 KB", version: "v1", updated: "2026-12-18" },
];

export const DEMO_MEDIA = [
  { id: "m1", title: "Evening Park Walk", album: "Family", size: "2.8 MB", date: "2026-12-30", color: "from-sky-500 to-emerald-400" },
  { id: "m2", title: "School Science Fair", album: "School", size: "3.1 MB", date: "2026-12-26", color: "from-blue-600 to-indigo-500" },
  { id: "m3", title: "Weekend Drive Map", album: "Trips", size: "1.9 MB", date: "2026-12-21", color: "from-slate-700 to-blue-500" },
  { id: "m4", title: "Home Garden Morning", album: "Personal", size: "2.4 MB", date: "2026-12-15", color: "from-emerald-500 to-teal-400" },
];

export const DEMO_CONTACTS = [
  { id: "ct1", name: "Kabir Rao", group: "Family", phone: "+91 98XXX 10201", favorite: true },
  { id: "ct2", name: "Meera Iyer", group: "Trusted Contacts", phone: "+91 98XXX 20452", favorite: true },
  { id: "ct3", name: "Greenfield School Office", group: "School", phone: "+91 80XXX 33910", favorite: false },
  { id: "ct4", name: "Dr. Arvind Kulkarni", group: "Medical", phone: "+91 98XXX 44812", favorite: false },
];

export const DEMO_ALERTS = [
  { id: "a1", severity: "info" as const, title: "Kabir arrived at Home — Koramangala", time: "3 min ago", channel: "Push · In-app", status: "Delivered" },
  { id: "a2", severity: "warning" as const, title: "Aarav's Pixel 8a battery reached 24%", time: "14 min ago", channel: "Push · Email", status: "Delivered" },
  { id: "a3", severity: "info" as const, title: "Weekly travel summary ready (opt-in)", time: "Yesterday", channel: "Email", status: "Delivered" },
  { id: "a4", severity: "critical" as const, title: "Work-hour boundary ended for Field Van #04", time: "Yesterday 18:00", channel: "In-app", status: "Enforced" },
];

export const DEMO_AUDIT_LOGS = [
  { id: "au1", actor: "Ananya Rao", action: "device.consent.reviewed", target: "Ananya's Pixel 9", time: "2026-12-31 11:42 IST" },
  { id: "au2", actor: "System Policy", action: "work_hours.location_stop", target: "Field Van #04", time: "2026-12-30 18:00 IST" },
  { id: "au3", actor: "Kabir Rao", action: "archive.export.requested", target: "Personal Contacts VCF", time: "2026-12-29 20:15 IST" },
  { id: "au4", actor: "System Auth", action: "session.mfa_verified", target: "Web Dashboard (Chrome)", time: "2026-12-29 09:11 IST" },
];
