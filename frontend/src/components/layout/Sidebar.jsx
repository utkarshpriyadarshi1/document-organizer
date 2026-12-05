import React from "react";
import appConfig from "../../../../app.config.json";

/**
 * Workstation Sidebar navigation rail.
 */
export function Sidebar({
  activeTab,
  onTabChange,
  backendConnected,
  onSyncData,
  t
}) {
  return (
    <aside className="w-18 bg-slate-900/90 border-r border-slate-800 p-3 flex flex-col items-center justify-between select-none">
      <div className="w-full flex flex-col items-center">
        {/* App Logo (navigates to Welcome) */}
        <button
          onClick={() => onTabChange("welcome")}
          title={t("welcomeNav")}
          aria-label={t("welcomeNav")}
          className="flex items-center justify-center mb-6 cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-xl shadow-lg shadow-indigo-500/30 text-white hover:scale-105 transition-transform">
            {appConfig.appName.charAt(0)}
          </div>
        </button>

        {/* Primary View Nav Buttons */}
        <nav className="space-y-3 w-full flex flex-col items-center">
          <button
            onClick={() => onTabChange("welcome")}
            title={t("welcomeNav")}
            aria-label={t("welcomeNav")}
            className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all cursor-pointer ${
              activeTab === "welcome"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20 font-semibold"
                : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
            }`}
          >
            <i className="fa-solid fa-house text-sm"></i>
          </button>
          <button
            onClick={() => onTabChange("search")}
            title="Search & Browse"
            aria-label="Search & Browse"
            className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all cursor-pointer ${
              activeTab === "search"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20 font-semibold"
                : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
            }`}
          >
            <i className="fa-solid fa-magnifying-glass text-sm"></i>
          </button>
          <button
            onClick={() => onTabChange("upload")}
            title="Ingest Document"
            aria-label="Ingest Document"
            className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all cursor-pointer ${
              activeTab === "upload"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20 font-semibold"
                : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
            }`}
          >
            <i className="fa-solid fa-file-import text-sm"></i>
          </button>
          <button
            onClick={() => onTabChange("system")}
            title="System Management"
            aria-label="System Management"
            className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all cursor-pointer ${
              activeTab === "system"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20 font-semibold"
                : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
            }`}
          >
            <i className="fa-solid fa-sliders text-sm"></i>
          </button>
          <button
            onClick={() => onTabChange("pricing")}
            title={t("pricingNav")}
            aria-label={t("pricingNav")}
            className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all cursor-pointer ${
              activeTab === "pricing"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20 font-semibold"
                : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
            }`}
          >
            <i className="fa-solid fa-crown text-sm"></i>
          </button>
        </nav>
      </div>

      {/* Backend Connection Indicator & Resync Button */}
      <button
        onClick={backendConnected ? onSyncData : undefined}
        title={backendConnected ? "Connected to Local Backend (Click to refresh)" : "Disconnected (Running in Mock Sandbox Mode)"}
        aria-label={backendConnected ? "Backend Online" : "Backend Offline"}
        className={`w-10 h-10 flex items-center justify-center rounded-xl bg-slate-850/40 border border-slate-800/60 shadow-sm transition-all ${
          backendConnected ? "cursor-pointer hover:bg-slate-800/60 hover:text-indigo-400" : "cursor-default opacity-80"
        }`}
      >
        <span
          className={`w-3 h-3 rounded-full ${
            backendConnected ? "bg-emerald-500 animate-pulse" : "bg-rose-500"
          }`}
        />
      </button>
    </aside>
  );
}

export default React.memo(Sidebar);
