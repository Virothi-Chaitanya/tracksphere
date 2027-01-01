"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  BarChart3,
  BatteryCharging,
  Bell,
  Building2,
  CalendarDays,
  Camera,
  CheckCircle2,
  ClipboardCopy,
  Contact,
  Download,
  FileText,
  FolderOpen,
  Globe,
  HardDrive,
  HeartPulse,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  MonitorSmartphone,
  PauseCircle,
  Phone,
  PlayCircle,
  Plus,
  Search,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Trash2,
  Upload,
  UserCog,
  Users,
  Video,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DeviceRecord } from "@tracksphere/shared";
import { CAPABILITY_STATE_META, COMPATIBILITY_MATRIX } from "@tracksphere/shared";
import {
  DEMO_ALERTS,
  DEMO_APP_USAGE,
  DEMO_AUDIT_LOGS,
  DEMO_CALL_ARCHIVE,
  DEMO_CONTACTS,
  DEMO_DEVICES,
  DEMO_FILES,
  DEMO_GEOFENCES,
  DEMO_MEDIA,
  DEMO_ROUTE_POINTS,
  DEMO_SCREEN_TIME_WEEK,
  DEMO_SMS_ARCHIVE,
  DEMO_SOCIAL_SECTIONS,
} from "@/lib/demo-data";
import { Brand } from "./Brand";
import { ThemeToggle } from "./ThemeToggle";
import { InteractiveMap } from "./InteractiveMap";
import { PairingModal } from "./PairingModal";

type NavKey =
  | "overview"
  | "devices"
  | "location"
  | "family"
  | "communication"
  | "social"
  | "media"
  | "remote"
  | "wellbeing"
  | "security"
  | "business"
  | "reports"
  | "account";

const NAV_GROUPS: { group: string; items: { key: NavKey; label: string; icon: typeof LayoutDashboard }[] }[] = [
  {
    group: "Core",
    items: [
      { key: "overview", label: "Overview", icon: LayoutDashboard },
      { key: "devices", label: "Devices & Health", icon: Smartphone },
      { key: "location", label: "Location & Trips", icon: MapPin },
      { key: "family", label: "Family & Geofences", icon: Users },
    ],
  },
  {
    group: "Personal Vault (Owner-Only)",
    items: [
      { key: "communication", label: "Calls & SMS Archive", icon: MessageSquare },
      { key: "social", label: "Social Apps & Email", icon: Share2 },
      { key: "media", label: "Media, Files & Share", icon: FolderOpen },
    ],
  },
  {
    group: "Assistance & Wellbeing",
    items: [
      { key: "remote", label: "Remote Assistance", icon: MonitorSmartphone },
      { key: "wellbeing", label: "Digital Wellbeing", icon: HeartPulse },
      { key: "security", label: "Security & Browser", icon: Lock },
    ],
  },
  {
    group: "Organization & Account",
    items: [
      { key: "business", label: "Business Fleet", icon: Building2 },
      { key: "reports", label: "Reports & Insights", icon: BarChart3 },
      { key: "account", label: "Account & Privacy", icon: UserCog },
    ],
  },
];

export function DashboardApp() {
  const [active, setActive] = useState<NavKey>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [devices, setDevices] = useState<DeviceRecord[]>(DEMO_DEVICES);
  const [selectedId, setSelectedId] = useState(DEMO_DEVICES[0].id);
  const [pairingOpen, setPairingOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [replayIndex, setReplayIndex] = useState(DEMO_ROUTE_POINTS.length - 1);
  const [toast, setToast] = useState<string | null>(null);
  const [remoteActive, setRemoteActive] = useState(false);
  const [clipboardText, setClipboardText] = useState("");
  const [sharedSnippet, setSharedSnippet] = useState<{ text: string; expires: string } | null>(null);

  const selected = devices.find((d) => d.id === selectedId) ?? devices[0];

  useEffect(() => {
    fetch("/api/devices")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.devices?.length) setDevices(data.devices);
      })
      .catch(() => undefined);
  }, []);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }

  async function mutateDevice(deviceId: string, action: "pause" | "resume" | "revoke") {
    const res = await fetch("/api/devices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, deviceId }),
    });
    const data = await res.json();
    if (res.ok && data.device) {
      setDevices((prev) => prev.map((d) => (d.id === deviceId ? data.device : d)));
      notify(data.message || `Updated ${data.device.name}`);
    } else {
      notify(data.error || "Failed to update device.");
    }
  }

  async function triggerSos() {
    const res = await fetch("/api/sos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deviceId: selected.id, note: "Test SOS alert from dashboard" }),
    });
    const data = await res.json();
    notify(data.disclaimer || "SOS incident logged.");
  }

  function exportPersonalData() {
    const payload = {
      exportedAt: new Date().toISOString(),
      notice: "Demo sandbox export — contains synthetic data only.",
      device: selected.name,
      callsCount: DEMO_CALL_ARCHIVE.length,
      smsCount: DEMO_SMS_ARCHIVE.length,
      contactsCount: DEMO_CONTACTS.length,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tracksphere-export-${selected.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify("Portable JSON export downloaded.");
  }

  function shareManualClipboard() {
    if (!clipboardText.trim()) return;
    const expires = new Date(Date.now() + 10 * 60 * 1000).toLocaleTimeString();
    setSharedSnippet({ text: clipboardText.trim(), expires });
    setClipboardText("");
    notify("Encrypted text snippet shared manually (auto-expires in 10 min).");
  }

  const onlineCount = devices.filter((d) => !d.sharingPaused && !d.sharingRevoked).length;

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Collapsible Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-slate-900 text-slate-200 transition-transform lg:static lg:translate-x-0 dark:border-slate-800 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
          <Brand compact inverse />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <Link href="/parent" className="block px-5 py-3 text-sm font-semibold text-cyan-300">Parent tools →</Link>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Dashboard modules">
          {NAV_GROUPS.map((group) => (
            <div key={group.group}>
              <div className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {group.group}
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = active === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        setActive(item.key);
                        setSidebarOpen(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition ${
                        isActive
                          ? "bg-blue-600 text-white shadow-sm"
                          : "text-slate-300 hover:bg-slate-800 hover:text-white"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="space-y-2 border-t border-slate-800 p-3">
          <button
            type="button"
            onClick={() => setPairingOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500"
          >
            <Plus className="h-4 w-4" />
            Add Authorized Device
          </button>
          <div className="flex items-center justify-between px-1 text-[11px] text-slate-400">
            <Link href="/admin" className="hover:text-white">
              Admin Console
            </Link>
            <Link href="/" className="inline-flex items-center gap-1 hover:text-white">
              <LogOut className="h-3 w-3" /> Exit
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-700 lg:hidden dark:border-slate-700 dark:text-slate-200"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              aria-label="Select device"
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {devices.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.sharingRevoked ? "Revoked" : d.sharingPaused ? "Paused" : d.freshness})
                </option>
              ))}
            </select>
            <span className="hidden rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800 sm:inline-flex dark:bg-amber-950 dark:text-amber-300">
              Demo Data Active
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search modules or records..."
                className="w-52 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <button
              type="button"
              onClick={triggerSos}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              SOS
            </button>
            <ThemeToggle />
          </div>
        </header>

        {toast && (
          <div className="mx-4 mt-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-medium text-blue-900 sm:mx-6 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-200">
            {toast}
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6">
          {/* OVERVIEW */}
          {active === "overview" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: "Devices Sharing", value: `${onlineCount} / ${devices.length}`, icon: Smartphone, sub: "Explicit consent active" },
                  { label: "Selected Battery", value: `${selected.batteryPct}%`, icon: BatteryCharging, sub: selected.charging ? "Charging" : selected.networkType },
                  { label: "Daily Distance", value: `${selected.dailyDistanceKm} km`, icon: MapPin, sub: selected.lastSyncLabel },
                  { label: "Screen Time", value: `${Math.floor(selected.screenTimeMinutes / 60)}h ${selected.screenTimeMinutes % 60}m`, icon: Activity, sub: "Usage access only" },
                ].map((stat) => (
                  <div key={stat.label} className="ts-card p-5">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{stat.label}</span>
                      <stat.icon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</div>
                    <div className="mt-1 text-[11px] text-slate-500">{stat.sub}</div>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                <div className="ts-card p-4 lg:col-span-8">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Consented Location Overview</h2>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => mutateDevice(selected.id, selected.sharingPaused ? "resume" : "pause")}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                      >
                        {selected.sharingPaused ? <PlayCircle className="h-3.5 w-3.5 text-emerald-600" /> : <PauseCircle className="h-3.5 w-3.5" />}
                        {selected.sharingPaused ? "Resume" : "Pause"}
                      </button>
                      <button
                        type="button"
                        onClick={() => mutateDevice(selected.id, "revoke")}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300"
                      >
                        Revoke
                      </button>
                    </div>
                  </div>
                  <InteractiveMap devices={devices} selectedId={selectedId} onSelect={setSelectedId} showRoute heightClass="h-[340px]" />
                </div>

                <div className="ts-card p-4 lg:col-span-4">
                  <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                    <Bell className="h-4 w-4 text-blue-600" />
                    Recent Alerts &amp; Delivery
                  </h2>
                  <div className="space-y-2.5">
                    {DEMO_ALERTS.map((a) => (
                      <div key={a.id} className="rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800">
                        <div className="font-medium text-slate-900 dark:text-white">{a.title}</div>
                        <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                          <span>{a.channel} · {a.time}</span>
                          <span className="text-emerald-600 dark:text-emerald-400">{a.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* DEVICES */}
          {active === "devices" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-slate-900 dark:text-white">Devices &amp; Health</h1>
                  <p className="text-xs text-slate-500">Authorized enrollment status, permission breakdown, and instant pause/revoke controls.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPairingOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Plus className="h-4 w-4" />
                  Add Phone (QR / Code)
                </button>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {devices.map((d) => (
                  <div key={d.id} className="ts-card p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white">{d.name}</div>
                        <div className="text-xs text-slate-500">{d.ownerName} · {d.manufacturer} {d.model} · {d.osVersion}</div>
                      </div>
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${d.sharingRevoked ? "bg-red-100 text-red-700" : d.sharingPaused ? "bg-slate-200 text-slate-700" : "bg-emerald-100 text-emerald-700"}`}>
                        {d.sharingRevoked ? "Revoked" : d.sharingPaused ? "Paused" : "Active"}
                      </span>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                      <div className="rounded-lg bg-slate-50 p-2 dark:bg-slate-900">
                        <div className="text-slate-500">Battery</div>
                        <div className="font-semibold">{d.batteryPct}%</div>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2 dark:bg-slate-900">
                        <div className="text-slate-500">Storage</div>
                        <div className="font-semibold">{d.storageFreeGb} GB free</div>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2 dark:bg-slate-900">
                        <div className="text-slate-500">Patch</div>
                        <div className="font-semibold">{d.securityPatch}</div>
                      </div>
                    </div>
                    <div className="mt-3 text-[11px] text-slate-500">
                      Recipients: {d.sharingRecipients.join(", ")} · Until: {d.sharingUntil}
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => mutateDevice(d.id, d.sharingPaused ? "resume" : "pause")}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
                      >
                        {d.sharingPaused ? "Resume sharing" : "Pause sharing"}
                      </button>
                      <button
                        type="button"
                        onClick={() => notify(`Ring / recovery request queued for ${d.name} (sandbox).`)}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
                      >
                        Ring / Lost Mode
                      </button>
                      <button
                        type="button"
                        onClick={() => mutateDevice(d.id, "revoke")}
                        className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300"
                      >
                        Revoke access
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* LOCATION & TRIPS */}
          {active === "location" && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">Location &amp; Trips</h1>
                <p className="text-xs text-slate-500">Street/satellite view, accuracy circles, route replay without gap fabrication, and CSV export.</p>
              </div>
              <div className="ts-card p-4">
                <InteractiveMap devices={devices} selectedId={selectedId} onSelect={setSelectedId} showRoute replayIndex={replayIndex} heightClass="h-[400px]" />
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
                    <span>Replay scrubber</span>
                    <span>{DEMO_ROUTE_POINTS[replayIndex].time} — {DEMO_ROUTE_POINTS[replayIndex].place} ({DEMO_ROUTE_POINTS[replayIndex].km} km)</span>
                  </div>
                  <input type="range" min={0} max={DEMO_ROUTE_POINTS.length - 1} value={replayIndex} onChange={(e) => setReplayIndex(Number(e.target.value))} className="mt-2 w-full accent-blue-600" />
                </div>
              </div>
              <div className="ts-card overflow-x-auto p-4">
                <table className="w-full text-left text-xs">
                  <thead className="text-slate-500">
                    <tr><th className="py-2">Time</th><th className="py-2">Waypoint</th><th className="py-2">Distance</th><th className="py-2">Status</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {DEMO_ROUTE_POINTS.map((p) => (
                      <tr key={p.time}>
                        <td className="py-2 font-mono">{p.time}</td>
                        <td className="py-2 font-medium">{p.place}</td>
                        <td className="py-2">{p.km} km</td>
                        <td className="py-2 text-slate-500">{p.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* FAMILY & GEOFENCES */}
          {active === "family" && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">Family Safety &amp; Geofences</h1>
                <p className="text-xs text-slate-500">Circular and polygon zones with duplicate-suppressed entry/exit alerts and safe arrival check-ins.</p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {DEMO_GEOFENCES.map((gf) => (
                  <div key={gf.id} className="ts-card p-5">
                    <div className="flex items-center justify-between">
                      <div className="font-semibold text-slate-900 dark:text-white">{gf.label}</div>
                      <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-blue-700 dark:bg-blue-950 dark:text-blue-300">{gf.shape}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">Radius: {gf.radiusMeters}m · Schedule: {gf.schedule} · {gf.devicesCount} devices</p>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className={gf.alertsEnabled ? "font-medium text-emerald-600" : "text-slate-400"}>
                        {gf.alertsEnabled ? "Entry/Exit alerts ON (deduped)" : "Alerts paused"}
                      </span>
                      <button type="button" onClick={() => notify(`Safe arrival check-in requested for ${gf.label}.`)} className="text-blue-600 hover:underline dark:text-blue-400">
                        Send check-in
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                SOS alerts notify your trusted contacts and record delivery status. TrackSphere does not guarantee emergency responder dispatch.
              </div>
            </div>
          )}

          {/* COMMUNICATION (OWNER-ONLY) */}
          {active === "communication" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-slate-900 dark:text-white">Personal Calls &amp; SMS/MMS Archive</h1>
                  <p className="text-xs text-slate-500">Owner-only encrypted imports. Never silently intercepts live calls or SMS, and family/plan ownership never grants access.</p>
                </div>
                <button type="button" onClick={() => notify("Owner archive importer ready (CSV/XML/JSON). No restricted Android permissions requested.")} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white">
                  <Upload className="h-3.5 w-3.5" /> Import Owner Backup
                </button>
              </div>
              <div className="grid gap-5 lg:grid-cols-2">
                <div className="ts-card p-5">
                  <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Phone className="h-4 w-4 text-blue-600" /> Call Records (Imported)</h2>
                  <div className="space-y-2 text-xs">
                    {DEMO_CALL_ARCHIVE.filter((c) => c.contact.toLowerCase().includes(search.toLowerCase())).map((c) => (
                      <div key={c.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                        <div>
                          <div className="font-semibold">{c.contact}</div>
                          <div className="text-[11px] text-slate-500">{c.type} · {c.date} · {c.source}</div>
                        </div>
                        <span className="font-mono text-slate-600 dark:text-slate-300">{c.durationSec}s</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="ts-card p-5">
                  <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><MessageSquare className="h-4 w-4 text-emerald-600" /> SMS/MMS Encrypted Vault</h2>
                  <div className="space-y-2 text-xs">
                    {DEMO_SMS_ARCHIVE.map((s) => (
                      <div key={s.id} className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold">{s.sender}</span>
                          <span className="text-[10px] text-emerald-600">AES-256 Vault</span>
                        </div>
                        <p className="mt-1 text-slate-600 dark:text-slate-400">{s.snippet}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SOCIAL APPS */}
          {active === "social" && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">Social Apps &amp; Email</h1>
                <p className="text-xs text-slate-500">Usage duration &amp; launch stats via Android Usage Access, plus optional owner archive imports. Zero live access to third-party chats.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {DEMO_SOCIAL_SECTIONS.map((app) => (
                  <div key={app.id} className="ts-card p-5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900 dark:text-white">{app.name}</span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {app.connected ? "OAuth Ready" : "Usage Only"}
                      </span>
                    </div>
                    <div className="mt-3 text-xl font-bold">{app.minutesToday} min <span className="text-xs font-normal text-slate-500">· {app.launches} launches</span></div>
                    <p className="mt-1 text-[11px] text-slate-500">{app.mode}</p>
                    <button type="button" onClick={() => notify(`${app.name}: owner export importer opened (read-only personal vault).`)} className="mt-3 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400">
                      Import personal archive →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MEDIA, FILES & MANUAL CLIPBOARD */}
          {active === "media" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">Media, Contacts, Calendar &amp; Cloud Files</h1>
                <p className="text-xs text-slate-500">User-selected backups only. Manual encrypted cross-device text share (never continuous background clipboard reading).</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {DEMO_MEDIA.map((m) => (
                  <div key={m.id} className="ts-card overflow-hidden">
                    <div className={`flex h-28 items-end bg-gradient-to-br ${m.color} p-3 text-white`}>
                      <ImageIcon className="h-4 w-4 opacity-90" />
                    </div>
                    <div className="p-3 text-xs">
                      <div className="font-semibold">{m.title}</div>
                      <div className="text-slate-500">{m.album} · {m.size} · {m.date}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <div className="ts-card p-5">
                  <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><HardDrive className="h-4 w-4 text-blue-600" /> Cloud File Explorer</h2>
                  <div className="space-y-2 text-xs">
                    {DEMO_FILES.map((f) => (
                      <div key={f.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-2.5 dark:border-slate-800">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-slate-400" />
                          <div>
                            <div className="font-medium">{f.name}</div>
                            <div className="text-[10px] text-slate-500">{f.folder} · {f.version} · {f.updated}</div>
                          </div>
                        </div>
                        <span className="text-slate-500">{f.size}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="ts-card space-y-4 p-5">
                  <div>
                    <h2 className="flex items-center gap-2 text-sm font-semibold"><ClipboardCopy className="h-4 w-4 text-emerald-600" /> Manual Encrypted Text Share</h2>
                    <p className="mt-1 text-[11px] text-slate-500">One-time cross-device share with 10-minute auto-expiry. Avoid pasting passwords or OTPs.</p>
                    <div className="mt-2 flex gap-2">
                      <input
                        type="text"
                        value={clipboardText}
                        onChange={(e) => setClipboardText(e.target.value)}
                        placeholder="Type or paste a link/note to share manually..."
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                      />
                      <button type="button" onClick={shareManualClipboard} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white">
                        Share
                      </button>
                    </div>
                    {sharedSnippet && (
                      <div className="mt-2 flex items-center justify-between rounded-lg bg-emerald-50 p-2.5 text-xs text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                        <span className="truncate">{sharedSnippet.text} (exp {sharedSnippet.expires})</span>
                        <button type="button" onClick={() => setSharedSnippet(null)} className="ml-2 text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    )}
                  </div>
                  <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
                    <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold"><Contact className="h-3.5 w-3.5" /> Contacts (VCF Ready) &amp; <CalendarDays className="ml-2 h-3.5 w-3.5" /> Calendar</h3>
                    <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                      {DEMO_CONTACTS.slice(0, 3).map((c) => (
                        <div key={c.id} className="flex justify-between"><span>{c.name} ({c.group})</span><span className="font-mono text-[11px]">{c.phone}</span></div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* REMOTE ASSISTANCE */}
          {active === "remote" && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">Approved Remote Assistance</h1>
                <p className="text-xs text-slate-500">WebRTC screen sharing, screenshots, and two-way voice/video always require fresh local approval on the device with a visible Stop chip. Protected banking/DRM screens stay black.</p>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {[
                  { title: "Request Screenshot", desc: "Sends a visible prompt to the phone user. Image is shared only if approved.", icon: Camera, btn: "Request Approval" },
                  { title: "WebRTC Screen Share", desc: "Time-limited session (up to 120 min/day, free) with persistent notification and Stop button.", icon: MonitorSmartphone, btn: remoteActive ? "Stop Demo Session" : "Request Screen Session" },
                  { title: "Two-Way Audio / Video", desc: "Local user controls camera & mic activation. Separate consent required for recording.", icon: Video, btn: "Send Invite" },
                ].map((card) => (
                  <div key={card.title} className="ts-card flex flex-col p-5">
                    <card.icon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                    <h2 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">{card.title}</h2>
                    <p className="mt-1.5 flex-1 text-xs text-slate-600 dark:text-slate-400">{card.desc}</p>
                    <button
                      type="button"
                      onClick={() => {
                        if (card.title === "WebRTC Screen Share") {
                          setRemoteActive(!remoteActive);
                          notify(!remoteActive ? "Demo prompt sent to device — awaiting fresh local approval." : "Remote session stopped immediately.");
                        } else {
                          notify(`${card.title}: fresh local approval prompt required (sandbox).`);
                        }
                      }}
                      className={`mt-4 rounded-lg px-3 py-2 text-xs font-semibold ${
                        card.title === "WebRTC Screen Share" && remoteActive
                          ? "bg-red-600 text-white"
                          : "bg-blue-600 text-white hover:bg-blue-700"
                      }`}
                    >
                      {card.btn}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DIGITAL WELLBEING */}
          {active === "wellbeing" && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">Digital Wellbeing &amp; Schedules</h1>
                <p className="text-xs text-slate-500">Standard consumer devices show reminders; enforced app restrictions require Android Enterprise / guardian supervision APIs.</p>
              </div>
              <div className="grid gap-5 lg:grid-cols-12">
                <div className="ts-card p-5 lg:col-span-7">
                  <h2 className="mb-4 text-sm font-semibold">Weekly Screen Time vs Study Mode (Minutes, Demo)</h2>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={DEMO_SCREEN_TIME_WEEK}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Bar dataKey="minutes" name="Screen Time" fill="#2563EB" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="study" name="Study Mode" fill="#10B981" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="ts-card p-5 lg:col-span-5">
                  <h2 className="mb-3 text-sm font-semibold">Top Apps Today</h2>
                  <div className="space-y-2.5 text-xs">
                    {DEMO_APP_USAGE.map((app) => (
                      <div key={app.name} className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-0 dark:border-slate-800">
                        <div>
                          <div className="font-medium">{app.name}</div>
                          <div className="text-[10px] text-slate-500">{app.category} · {app.launches} launches</div>
                        </div>
                        <span className="font-semibold text-blue-600 dark:text-blue-400">{app.minutes}m</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECURITY & BROWSER */}
          {active === "security" && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">Security, Browser Reports &amp; Capability States</h1>
                <p className="text-xs text-slate-500">Private browsing, OTPs, banking alerts, and sensitive URL parameters are always excluded.</p>
              </div>
              <div className="ts-card overflow-x-auto p-4">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                    <tr><th className="py-2 pr-4">Capability</th><th className="py-2 pr-4">State</th><th className="py-2">Notes</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {COMPATIBILITY_MATRIX.slice(0, 7).map((item) => (
                      <tr key={item.id}>
                        <td className="py-2.5 pr-4 font-medium">{item.capability}</td>
                        <td className="py-2.5 pr-4">
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {CAPABILITY_STATE_META[item.state].label}
                          </span>
                        </td>
                        <td className="py-2.5 text-slate-500">{item.limitation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="ts-card p-5">
                <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Globe className="h-4 w-4 text-blue-600" /> Access Audit History</h2>
                <div className="space-y-2 text-xs">
                  {DEMO_AUDIT_LOGS.map((l) => (
                    <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-900">
                      <span className="font-mono text-blue-600 dark:text-blue-400">{l.action}</span>
                      <span>{l.actor} → {l.target}</span>
                      <span className="text-slate-500">{l.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* BUSINESS FLEET */}
          {active === "business" && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">Business Fleet &amp; Work-Hour Policies</h1>
                <p className="text-xs text-slate-500">Disclosed company-owned enrollment with strict 09:00–18:00 IST work-hour limits. Org admins cannot access employee personal archives.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { label: "Active Work-Hour Window", value: "09:00 – 18:00 IST" },
                  { label: "Managed Seats (Demo)", value: "1 / 10" },
                  { label: "Personal Archive Isolation", value: "Enforced (RLS)" },
                ].map((b) => (
                  <div key={b.label} className="ts-card p-5">
                    <div className="text-xs text-slate-500">{b.label}</div>
                    <div className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{b.value}</div>
                  </div>
                ))}
              </div>
              <div className="ts-card p-5 text-xs text-slate-600 dark:text-slate-400">
                Enterprise modules ready for Android Management API, SAML/OIDC SSO, SCIM provisioning, and HMAC-signed webhooks. See <code>apps/api</code> and <code>docs/OPENAPI.yaml</code>.
              </div>
            </div>
          )}

          {/* REPORTS & INSIGHTS */}
          {active === "reports" && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">Reports, Statistics &amp; Opt-In Insights</h1>
                <p className="text-xs text-slate-500">Raw private data is never sent to external AI providers without explicit authorization.</p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="ts-card p-5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" /> Weekly Summary (Demo)
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    Total consented travel distance across family devices was 28.2 km this week (excluding work-hour Field Van #04). Battery health warnings triggered once for Aarav&apos;s Pixel 8a at 24%.
                  </p>
                </div>
                <div className="ts-card p-5">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">Portable Exports</div>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">Download your structured JSON archive immediately. Available free on all plans.</p>
                  <button type="button" onClick={exportPersonalData} className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">
                    <Download className="h-3.5 w-3.5" /> Export JSON Archive
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ACCOUNT & PRIVACY */}
          {active === "account" && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">Account, Free Access &amp; Privacy Rights</h1>
                <p className="text-xs text-slate-500">All TrackSphere features are completely free with no subscriptions or paywalls.</p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="ts-card p-5">
                  <h2 className="text-sm font-semibold">Access Status</h2>
                  <div className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">Free — All Features Included</div>
                  <p className="mt-1 text-xs text-slate-500">No credit card, trial limits, or paid add-ons required.</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link href="/parent" className="inline-flex rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700">
                      Admin / Parent Portal
                    </Link>
                    <Link href="/child" className="inline-flex rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700">
                      Child / Client Portal
                    </Link>
                  </div>
                </div>
                <div className="ts-card space-y-3 p-5">
                  <h2 className="flex items-center gap-1.5 text-sm font-semibold"><ShieldCheck className="h-4 w-4 text-emerald-500" /> Data Rights (DPDP &amp; GDPR Ready)</h2>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={exportPersonalData} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700">
                      <Download className="h-3.5 w-3.5" /> Export My Data
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/privacy", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ scope: "full_account" }),
                        });
                        notify("Deletion request logged in sandbox audit queue.");
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Request Account Deletion
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      <PairingModal open={pairingOpen} onClose={() => setPairingOpen(false)} />
    </div>
  );
}
