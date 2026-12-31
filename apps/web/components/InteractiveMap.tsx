"use client";

import { useState } from "react";
import { Layers, Navigation, PauseCircle, ShieldCheck } from "lucide-react";
import type { DeviceRecord } from "@tracksphere/shared";
import { DEMO_GEOFENCES, DEMO_ROUTE_POINTS } from "@/lib/demo-data";

export function InteractiveMap({
  devices,
  selectedId,
  onSelect,
  showRoute = false,
  replayIndex = DEMO_ROUTE_POINTS.length - 1,
  heightClass = "h-[360px]",
}: {
  devices: DeviceRecord[];
  selectedId: string;
  onSelect: (id: string) => void;
  showRoute?: boolean;
  replayIndex?: number;
  heightClass?: string;
}) {
  const [layer, setLayer] = useState<"street" | "satellite">("street");
  const visibleRoute = DEMO_ROUTE_POINTS.slice(0, replayIndex + 1);
  const selected = devices.find((d) => d.id === selectedId) ?? devices[0];

  const isSatellite = layer === "satellite";

  return (
    <div className={`relative w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 ${heightClass}`}>
      <svg
        viewBox="0 0 100 72"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        role="img"
        aria-label="Interactive TrackSphere consent-based demo map"
      >
        {/* Background */}
        <rect width="100" height="72" fill={isSatellite ? "#0f2922" : "#eef2f6"} />

        {/* Subtle city blocks / terrain */}
        {isSatellite ? (
          <>
            <path d="M0 15 Q30 5 60 18 T100 10 L100 72 L0 72 Z" fill="#133329" />
            <rect x="10" y="12" width="18" height="14" rx="2" fill="#1c3f34" />
            <rect x="40" y="28" width="22" height="18" rx="2" fill="#1a3b31" />
            <rect x="68" y="38" width="24" height="22" rx="2" fill="#1c3e33" />
          </>
        ) : (
          <>
            <rect x="6" y="8" width="20" height="15" rx="2" fill="#e2e8f0" opacity="0.65" />
            <rect x="34" y="6" width="16" height="14" rx="2" fill="#dcebe4" opacity="0.85" />
            <rect x="58" y="12" width="26" height="18" rx="2" fill="#e2e8f0" opacity="0.55" />
            <rect x="12" y="36" width="18" height="22" rx="2" fill="#e2e8f0" opacity="0.6" />
            <rect x="42" y="42" width="19" height="18" rx="2" fill="#dcebe4" opacity="0.7" />
            <rect x="70" y="44" width="22" height="18" rx="2" fill="#e2e8f0" opacity="0.6" />
          </>
        )}

        {/* Road grid */}
        <g stroke={isSatellite ? "#334155" : "#ffffff"} strokeWidth="1.6" fill="none" strokeLinecap="round">
          <path d="M0 24 L100 28" />
          <path d="M0 49 L100 44" />
          <path d="M26 0 L31 72" />
          <path d="M54 0 L50 72" />
          <path d="M79 0 L82 72" />
        </g>
        <g stroke={isSatellite ? "#64748b" : "#cbd5e1"} strokeWidth="0.6" fill="none" strokeDasharray="1.5 1.5">
          <path d="M0 37 L100 37" />
          <path d="M12 0 L68 72" />
        </g>

        {/* Geofences */}
        {DEMO_GEOFENCES.map((gf) => (
          <g key={gf.id}>
            <circle
              cx={gf.mapX}
              cy={gf.mapY}
              r={gf.type === "office" ? 7.5 : gf.type === "school" ? 6.8 : 6}
              fill={
                gf.type === "home"
                  ? "rgba(16,185,129,0.16)"
                  : gf.type === "school"
                    ? "rgba(37,99,235,0.14)"
                    : "rgba(245,158,11,0.14)"
              }
              stroke={gf.type === "home" ? "#10b981" : gf.type === "school" ? "#2563eb" : "#f59e0b"}
              strokeWidth="0.45"
              strokeDasharray={gf.shape === "polygon" ? "1.4 0.9" : undefined}
            />
            <text
              x={gf.mapX}
              y={gf.mapY + 9.2}
              textAnchor="middle"
              fontSize="2.2"
              fontWeight="600"
              fill={isSatellite ? "#cbd5e1" : "#334155"}
            >
              {gf.label.split(" — ")[0]}
            </text>
          </g>
        ))}

        {/* Route replay line (never fabricates missing gaps) */}
        {showRoute && visibleRoute.length > 1 && (
          <>
            <polyline
              points={visibleRoute.map((p) => `${p.x},${p.y}`).join(" ")}
              fill="none"
              stroke="#2563eb"
              strokeWidth="0.95"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {visibleRoute.map((p, idx) => (
              <g key={p.time}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={idx === visibleRoute.length - 1 ? 1.8 : 1.1}
                  fill={idx === visibleRoute.length - 1 ? "#10b981" : "#2563eb"}
                  stroke="#ffffff"
                  strokeWidth="0.4"
                />
              </g>
            ))}
          </>
        )}

        {/* Consented device markers */}
        {devices.map((device) => {
          if (device.sharingPaused || device.sharingRevoked || !device.location) return null;
          const isSelected = device.id === selectedId;
          const color =
            device.freshness === "live"
              ? "#10b981"
              : device.freshness === "delayed"
                ? "#f59e0b"
                : "#2563eb";
          return (
            <g
              key={device.id}
              onClick={() => onSelect(device.id)}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label={`Select ${device.name}`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") onSelect(device.id);
              }}
            >
              {/* Accuracy radius */}
              <circle
                cx={device.location.mapX}
                cy={device.location.mapY}
                r={isSelected ? 4.4 : 3.1}
                fill={color}
                opacity={isSelected ? 0.22 : 0.14}
              />
              {isSelected && (
                <circle
                  cx={device.location.mapX}
                  cy={device.location.mapY}
                  r="3.2"
                  fill="none"
                  stroke={color}
                  strokeWidth="0.45"
                  className="ts-pulse-ring"
                  style={{ transformOrigin: `${device.location.mapX}px ${device.location.mapY}px` }}
                />
              )}
              <circle
                cx={device.location.mapX}
                cy={device.location.mapY}
                r={isSelected ? 2.1 : 1.65}
                fill={color}
                stroke="#ffffff"
                strokeWidth="0.55"
              />
            </g>
          );
        })}
      </svg>

      {/* Top-left Demo label */}
      <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-slate-900/85 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
        Demo data · Fictional map
      </div>

      {/* Top-right Street / Satellite switcher */}
      <div className="absolute right-3 top-3 flex items-center gap-1 rounded-lg border border-slate-200 bg-white/95 p-1 shadow-sm backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
        <button
          type="button"
          onClick={() => setLayer("street")}
          className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition ${
            layer === "street" ? "bg-slate-900 text-white dark:bg-blue-600" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300"
          }`}
        >
          <Layers className="h-3 w-3" />
          Street
        </button>
        <button
          type="button"
          onClick={() => setLayer("satellite")}
          className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition ${
            layer === "satellite" ? "bg-slate-900 text-white dark:bg-blue-600" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300"
          }`}
        >
          Satellite
        </button>
      </div>

      {/* Bottom overlay card for selected device */}
      {selected && (
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white/95 px-3.5 py-2.5 shadow-sm backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-semibold text-slate-900 dark:text-white">{selected.name}</span>
              {selected.sharingPaused || selected.sharingRevoked ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  <PauseCircle className="h-3 w-3" />
                  {selected.sharingRevoked ? "Revoked" : "Paused"}
                </span>
              ) : (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    selected.freshness === "live"
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                      : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                  }`}
                >
                  {selected.freshness === "live" ? "Live" : selected.freshness === "delayed" ? "Delayed" : "Last known"}
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate text-xs text-slate-600 dark:text-slate-400">
              {selected.sharingPaused || selected.sharingRevoked
                ? "Location hidden immediately by owner control. No telemetry uploaded while paused."
                : `${selected.location?.address ?? "Unavailable"} · ±${selected.location?.accuracyMeters ?? 0}m · ${selected.lastSyncLabel}`}
            </p>
          </div>
          {!selected.sharingPaused && !selected.sharingRevoked && selected.location && (
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <Navigation className="h-3.5 w-3.5 text-blue-600" />
              <span>{selected.batteryPct}% battery</span>
              <span>·</span>
              <span>{selected.location.speedKmh} km/h</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
