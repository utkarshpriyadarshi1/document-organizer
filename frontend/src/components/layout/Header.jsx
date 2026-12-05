import React from "react";
import appConfig from "../../../../app.config.json";

/**
 * Workstation Header component.
 */
export function Header({
  lang,
  setLang,
  theme,
  setTheme,
  activeTierId = "freemium",
  t,
  onOpenPricing,
  onOpenHealth,
  onOpenPreferences,
  onOpenHelp,
  onOpenLogs
}) {
  return (
    <header className="bg-slate-900 border-b border-slate-800/80 px-4 py-2 flex items-center justify-between select-none">
      {/* Client Window Title */}
      <div className="text-xs font-semibold text-slate-400 tracking-wider flex items-center space-x-2">
        <i className="fa-solid fa-box-archive text-indigo-400 text-[11px]"></i>
        <span>{appConfig.appName} {t("localWorkstation")}</span>
      </div>

      {/* Top-Right Controls */}
      <div className="flex items-center space-x-2">
        {/* Active Pricing Tier Pill */}
        <button
          onClick={onOpenPricing}
          title="View Plans & Pricing Tiers"
          aria-label="Active Subscription Tier"
          className="text-[10px] bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 px-2.5 py-0.5 rounded-full font-bold tracking-wide uppercase transition-all cursor-pointer flex items-center space-x-1"
        >
          <i className="fa-solid fa-crown text-[9px] text-amber-400"></i>
          <span>{activeTierId}</span>
        </button>

        {/* Health Quick Link */}
        <button
          onClick={onOpenHealth}
          title="Application Health & Metrics Dashboard"
          aria-label="Health and Metrics"
          className="p-1.5 rounded-lg bg-slate-955 border border-slate-800 text-emerald-400 hover:bg-slate-800 hover:text-emerald-300 transition-all cursor-pointer flex items-center justify-center h-7 w-7"
        >
          <i className="fa-solid fa-heart-pulse text-[11px]"></i>
        </button>

        {/* i18n Language Toggle Button */}
        <button
          onClick={() => setLang(lang === "en" ? "hi" : "en")}
          title="Toggle Language (English / Hindi)"
          aria-label="Toggle Language"
          className="p-1.5 rounded-lg bg-slate-955 border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-indigo-400 transition-all cursor-pointer flex items-center justify-center h-7 w-7"
        >
          <i className="fa-solid fa-language text-indigo-400 text-[11px]"></i>
        </button>

        {/* Theme Toggle Button */}
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          title={`Switch to ${theme === "dark" ? "Light" : "Dark"} mode`}
          aria-label="Toggle Theme"
          className="p-1.5 rounded-lg bg-slate-955 border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-indigo-400 transition-all cursor-pointer flex items-center justify-center h-7 w-7"
        >
          {theme === "dark" ? (
            <i className="fa-solid fa-sun text-amber-500 text-[11px]"></i>
          ) : (
            <i className="fa-solid fa-moon text-indigo-400 text-[11px]"></i>
          )}
        </button>

        {/* Preferences Button */}
        <button
          onClick={onOpenPreferences}
          title="Open System Preferences"
          aria-label="Open System Preferences"
          className="p-1.5 rounded-lg bg-slate-955 border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-indigo-400 transition-all cursor-pointer flex items-center justify-center h-7 w-7"
        >
          <i className="fa-solid fa-sliders text-[11px]"></i>
        </button>

        {/* Help Button */}
        <button
          onClick={onOpenHelp}
          title="Open Documentation & Help"
          aria-label="Open Documentation & Help"
          className="p-1.5 rounded-lg bg-slate-955 border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-indigo-400 transition-all cursor-pointer flex items-center justify-center h-7 w-7"
        >
          <i className="fa-solid fa-circle-question text-[11px]"></i>
        </button>

        {/* Live Logs Button */}
        <button
          onClick={onOpenLogs}
          title="Open Application Execution Logs"
          aria-label="Open Application Execution Logs"
          className="p-1.5 rounded-lg bg-slate-955 border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-indigo-400 transition-all cursor-pointer flex items-center justify-center h-7 w-7"
        >
          <i className="fa-solid fa-terminal text-[11px]"></i>
        </button>
      </div>
    </header>
  );
}

export default React.memo(Header);
