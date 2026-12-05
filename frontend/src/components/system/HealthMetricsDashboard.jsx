import React, { useState, useEffect, useCallback } from "react";
import { formatBytesToMB, formatBytesToGB } from "../../utils/formatters";
import { useToast } from "../../context/ToastContext";

/**
 * Formats milliseconds into human-readable uptime (e.g., '2h 14m 05s').
 */
function formatUptime(ms) {
  if (!ms || ms < 0) return "0s";
  const totalSec = Math.floor(ms / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
}

/**
 * Application Health Metrics & Telemetry Dashboard component.
 * Displays live JVM heap, CPU/threads, SQLite latency, HTTP request metrics, and storage telemetry.
 */
export function HealthMetricsDashboard({
  backendConnected,
  files = [],
  categories = [],
  backupHistory = [],
  storageStats,
  activeTierId = "freemium",
  t
}) {
  const { showToast } = useToast();
  const [metrics, setMetrics] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [autoRefreshSec, setAutoRefreshSec] = useState(10);
  const [lastUpdated, setLastUpdated] = useState(null);

  const buildMockMetrics = useCallback(() => {
    const mockHeapUsed = 64 * 1024 * 1024 + Math.floor(Math.random() * 12 * 1024 * 1024);
    const mockHeapMax = 256 * 1024 * 1024;
    return {
      health: {
        status: "UP",
        version: "1.0.24",
        uptimeMs: 1842000,
        database: { status: "UP", engine: "Mock Sandbox Store", latencyMs: 1 },
        storage: { status: "UP" }
      },
      jvm: {
        heapUsedBytes: mockHeapUsed,
        heapMaxBytes: mockHeapMax,
        heapUtilizationPercent: Math.round((mockHeapUsed / mockHeapMax) * 1000) / 10,
        nonHeapUsedBytes: 38 * 1024 * 1024,
        uptimeMs: 1842000,
        activeThreads: 18,
        peakThreads: 24,
        availableProcessors: navigator.hardwareConcurrency || 8,
        systemLoadAverage: 0.42,
        javaVersion: "Mock Runtime (Offline)",
        osName: navigator.platform || "Workstation"
      },
      http: {
        totalRequests: 48,
        errorRequests: 0,
        averageLatencyMs: 4.2,
        maxLatencyMs: 19
      },
      storage: {
        totalSpaceBytes: storageStats?.totalSpace || 256000000000,
        freeSpaceBytes: storageStats?.freeSpace || 120000000000,
        organizedSizeBytes: storageStats?.organizedSize || 3612500,
        uploadsSizeBytes: storageStats?.uploadsSize || 1548200,
        backupsSizeBytes: 2450000
      },
      counts: {
        documents: files.length,
        metadataRecords: files.length,
        categories: categories.length,
        backups: backupHistory.length
      },
      activeTier: activeTierId
    };
  }, [storageStats, files.length, categories.length, backupHistory.length, activeTierId]);

  const fetchMetrics = useCallback(async (manual = false) => {
    setIsLoading(true);
    if (!backendConnected) {
      setMetrics(buildMockMetrics());
      setLastUpdated(new Date());
      setIsLoading(false);
      if (manual) showToast("Refreshed simulated telemetry (Mock Mode)", "info", 2000);
      return;
    }

    try {
      const res = await fetch("http://localhost:8080/api/metrics/dashboard");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setMetrics(data);
      setLastUpdated(new Date());
      if (manual) showToast("Health metrics refreshed", "success", 2000);
    } catch (err) {
      console.error("Failed to fetch health metrics:", err);
      if (manual) showToast("Failed to fetch live metrics: " + err.message, "error");
    } finally {
      setIsLoading(false);
    }
  }, [backendConnected, buildMockMetrics, showToast]);

  useEffect(() => {
    fetchMetrics(false);
  }, [fetchMetrics]);

  useEffect(() => {
    if (!autoRefreshSec) return;
    const id = setInterval(() => {
      fetchMetrics(false);
    }, autoRefreshSec * 1000);
    return () => clearInterval(id);
  }, [autoRefreshSec, fetchMetrics]);

  const healthStatus = metrics?.health?.status || "UP";
  const dbStatus = metrics?.health?.database?.status || "UP";
  const heapPct = metrics?.jvm?.heapUtilizationPercent ?? 0;

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            {t("healthHeading")}
          </h2>
          <p className="text-slate-400 mt-1 text-sm">{t("healthSub")}</p>
        </div>

        <div className="flex items-center space-x-2.5 self-start md:self-center">
          <div className="flex items-center space-x-2 bg-slate-900/60 border border-slate-800 rounded-xl px-3 py-1.5 text-xs">
            <span className="text-slate-400">{t("healthAutoRefresh")}:</span>
            <select
              value={autoRefreshSec}
              onChange={(e) => setAutoRefreshSec(Number(e.target.value))}
              className="bg-slate-955 border border-slate-800 rounded-lg px-2 py-1 text-xs text-slate-200 focus:outline-none"
            >
              <option value={0}>Manual</option>
              <option value={5}>5s</option>
              <option value={10}>10s</option>
              <option value={30}>30s</option>
            </select>
          </div>

          <button
            onClick={() => fetchMetrics(true)}
            disabled={isLoading}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-550 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-2 shadow-md shadow-indigo-600/20"
          >
            <i className={`fa-solid fa-arrows-rotate ${isLoading ? "animate-spin" : ""}`}></i>
            <span>{t("healthRefresh")}</span>
          </button>
        </div>
      </div>

      {/* Top Health Status Strip */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Overall Service Probe */}
        <div className="bg-slate-900/50 border border-slate-800/80 p-4 rounded-2xl">
          <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-slate-500">
            <span>Service Probe</span>
            <i className="fa-solid fa-heart-pulse text-emerald-400"></i>
          </div>
          <div className="mt-3 flex items-center space-x-2">
            <span
              className={`w-3 h-3 rounded-full ${
                healthStatus === "UP"
                  ? "bg-emerald-500 animate-pulse"
                  : healthStatus === "DEGRADED"
                  ? "bg-amber-500"
                  : "bg-rose-500"
              }`}
            />
            <span className="text-2xl font-black text-slate-100">{healthStatus}</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            {backendConnected ? "Actuator + /api/health live" : "Mock Sandbox Mode"}
          </p>
        </div>

        {/* Database Latency */}
        <div className="bg-slate-900/50 border border-slate-800/80 p-4 rounded-2xl">
          <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-slate-500">
            <span>{t("healthDbStatus")}</span>
            <i className="fa-solid fa-database text-indigo-400"></i>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-black text-emerald-400">{dbStatus}</span>
            <span className="text-xs font-mono text-slate-400">
              {metrics?.health?.database?.latencyMs ?? 0} ms ping
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2 truncate">
            {metrics?.health?.database?.engine || "SQLite / JPA"}
          </p>
        </div>

        {/* HTTP Throughput */}
        <div className="bg-slate-900/50 border border-slate-800/80 p-4 rounded-2xl">
          <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-slate-500">
            <span>{t("healthHttpTraffic")}</span>
            <i className="fa-solid fa-gauge-high text-indigo-400"></i>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-black text-slate-100">
              {metrics?.http?.totalRequests ?? 0}
            </span>
            <span className="text-xs text-slate-400">reqs</span>
            <span className="text-xs font-mono text-indigo-400 ml-auto">
              avg {metrics?.http?.averageLatencyMs ?? 0} ms
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            5xx Errors: {metrics?.http?.errorRequests ?? 0} | Max: {metrics?.http?.maxLatencyMs ?? 0} ms
          </p>
        </div>

        {/* Service Uptime */}
        <div className="bg-slate-900/50 border border-slate-800/80 p-4 rounded-2xl">
          <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-slate-500">
            <span>{t("healthUptime")}</span>
            <i className="fa-solid fa-clock text-purple-400"></i>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-slate-100">
              {formatUptime(metrics?.jvm?.uptimeMs)}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            Last sync: {lastUpdated ? lastUpdated.toLocaleTimeString() : "-"}
          </p>
        </div>
      </div>

      {/* JVM & Storage Detail Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* JVM Memory & Threads */}
        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
              <i className="fa-solid fa-memory text-indigo-400"></i>
              <span>{t("healthJvmHeap")}</span>
            </h3>
            <span className="text-xs font-mono text-indigo-400 font-bold">{heapPct}%</span>
          </div>

          <div className="w-full h-3 bg-slate-950 border border-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                heapPct > 85
                  ? "bg-rose-500"
                  : heapPct > 65
                  ? "bg-amber-500"
                  : "bg-gradient-to-r from-indigo-500 to-emerald-500"
              }`}
              style={{ width: `${Math.min(100, heapPct)}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs pt-2">
            <div className="bg-slate-955/50 border border-slate-850 p-3 rounded-xl">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Heap Used / Max</span>
              <span className="font-mono text-slate-200 font-semibold">
                {formatBytesToMB(metrics?.jvm?.heapUsedBytes)} / {formatBytesToMB(metrics?.jvm?.heapMaxBytes)} MB
              </span>
            </div>
            <div className="bg-slate-955/50 border border-slate-850 p-3 rounded-xl">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Non-Heap Memory</span>
              <span className="font-mono text-slate-200 font-semibold">
                {formatBytesToMB(metrics?.jvm?.nonHeapUsedBytes)} MB
              </span>
            </div>
            <div className="bg-slate-955/50 border border-slate-850 p-3 rounded-xl">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Threads (Live / Peak)</span>
              <span className="font-mono text-slate-200 font-semibold">
                {metrics?.jvm?.activeThreads ?? 0} / {metrics?.jvm?.peakThreads ?? 0}
              </span>
            </div>
            <div className="bg-slate-955/50 border border-slate-850 p-3 rounded-xl">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Runtime & Cores</span>
              <span className="font-mono text-slate-200 font-semibold truncate block">
                Java {metrics?.jvm?.javaVersion || "17+"} ({metrics?.jvm?.availableProcessors ?? 4} cores)
              </span>
            </div>
          </div>
        </div>

        {/* Storage & Entity Inventory */}
        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
              <i className="fa-solid fa-boxes-stacked text-emerald-400"></i>
              <span>Archive Telemetry & Counts</span>
            </h3>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30">
              Tier: {(metrics?.activeTier || activeTierId).toUpperCase()}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-slate-955/50 border border-slate-850 p-3 rounded-xl">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Organized Archive</span>
              <span className="text-base font-bold text-indigo-400">
                {formatBytesToMB(metrics?.storage?.organizedSizeBytes)} MB
              </span>
            </div>
            <div className="bg-slate-955/50 border border-slate-850 p-3 rounded-xl">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Backups Footprint</span>
              <span className="text-base font-bold text-emerald-400">
                {formatBytesToMB(metrics?.storage?.backupsSizeBytes)} MB
              </span>
            </div>
            <div className="bg-slate-955/50 border border-slate-850 p-3 rounded-xl">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Indexed Documents</span>
              <span className="text-base font-bold text-slate-100">
                {metrics?.counts?.documents ?? 0}
              </span>
            </div>
            <div className="bg-slate-955/50 border border-slate-850 p-3 rounded-xl">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Categories / Backups</span>
              <span className="text-base font-bold text-slate-100">
                {metrics?.counts?.categories ?? 0} / {metrics?.counts?.backups ?? 0}
              </span>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 pt-1 flex justify-between border-t border-slate-850">
            <span>Host Disk Free: {formatBytesToGB(metrics?.storage?.freeSpaceBytes)} GB</span>
            <span className="font-mono text-indigo-400">/actuator/health & /api/metrics/dashboard</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default React.memo(HealthMetricsDashboard);
