import React from "react";
import appConfig from "../../../../app.config.json";
import { formatBytesToMB } from "../../utils/formatters";

/**
 * Frontend Welcome & Onboarding Launchpad Page.
 */
export function WelcomePage({
  backendConnected,
  activeTierId = "freemium",
  files = [],
  categories = [],
  storageStats,
  onNavigate,
  onOpenHelp,
  t
}) {
  const quickCards = [
    {
      id: "upload",
      title: t("welcomeGetStarted"),
      desc: "Copy, hash (SHA-256), and index new PDFs, images, and office docs.",
      icon: "fa-solid fa-file-import",
      color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
      action: () => onNavigate("upload")
    },
    {
      id: "search",
      title: t("welcomeExploreIndex"),
      desc: "Instant multi-filter SQLite search and organized disk folder explorer.",
      icon: "fa-solid fa-magnifying-glass",
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
      action: () => onNavigate("search")
    },
    {
      id: "health",
      title: t("welcomeViewHealth"),
      desc: "Monitor JVM heap, SQLite latency, HTTP throughput, and partition space.",
      icon: "fa-solid fa-heart-pulse",
      color: "text-amber-400 bg-amber-500/10 border-amber-500/20",
      action: () => onNavigate("system", "health")
    },
    {
      id: "pricing",
      title: t("welcomeViewPlans"),
      desc: "Compare Freemium, Basic, Pro, and Max tiers and deployment options.",
      icon: "fa-solid fa-crown",
      color: "text-purple-400 bg-purple-500/10 border-purple-500/20",
      action: () => onNavigate("pricing")
    }
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fadeIn">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/60 border border-slate-800/90 p-8 shadow-2xl">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
            {t("welcomeBadge")}
          </span>
          <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-slate-800 text-slate-300 border border-slate-700/60">
            v{appConfig.version}
          </span>
          <span
            className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
              backendConnected
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                : "bg-amber-500/10 text-amber-400 border-amber-500/30"
            }`}
          >
            {backendConnected ? t("connectedPort") : t("disconnectedMock")}
          </span>
          <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-purple-500/15 text-purple-300 border border-purple-500/30">
            Plan: {activeTierId.toUpperCase()}
          </span>
        </div>

        <h1 className="text-4xl font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-300 bg-clip-text text-transparent">
          Welcome to {appConfig.heading}
        </h1>
        <p className="text-indigo-400 font-semibold text-base mt-1">{appConfig.subtitle}</p>
        <p className="text-slate-400 text-sm mt-3 max-w-2xl leading-relaxed">
          {appConfig.goal}
        </p>

        <div className="flex flex-wrap gap-3 mt-6">
          <button
            onClick={() => onNavigate("upload")}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/20 transition-all cursor-pointer flex items-center space-x-2"
          >
            <i className="fa-solid fa-cloud-arrow-up"></i>
            <span>{t("welcomeGetStarted")}</span>
          </button>
          <button
            onClick={() => onNavigate("search")}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700/70 transition-all cursor-pointer flex items-center space-x-2"
          >
            <i className="fa-solid fa-folder-tree"></i>
            <span>{t("welcomeExploreIndex")}</span>
          </button>
          <button
            onClick={onOpenHelp}
            className="px-4 py-2.5 rounded-xl bg-slate-955 hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-xs font-semibold border border-slate-800 transition-all cursor-pointer flex items-center space-x-2"
          >
            <i className="fa-solid fa-book-open"></i>
            <span>{t("helpTitle")}</span>
          </button>
        </div>
      </section>

      {/* Snapshot KPIs */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Indexed Documents
          </span>
          <div className="text-2xl font-black text-slate-100 mt-1">{files.length}</div>
        </div>
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Categories Active
          </span>
          <div className="text-2xl font-black text-indigo-400 mt-1">{categories.length}</div>
        </div>
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Archive Size
          </span>
          <div className="text-2xl font-black text-emerald-400 mt-1">
            {formatBytesToMB(storageStats?.organizedSize)} MB
          </div>
        </div>
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Active Tier
          </span>
          <div className="text-2xl font-black text-purple-400 mt-1 uppercase">
            {activeTierId}
          </div>
        </div>
      </section>

      {/* Quick Launch Grid */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          {t("welcomeQuickActions")}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quickCards.map(card => (
            <button
              key={card.id}
              onClick={card.action}
              className="text-left bg-slate-900/40 hover:bg-slate-900/70 border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-5 transition-all cursor-pointer group flex items-start space-x-4"
            >
              <div className={`w-11 h-11 rounded-xl border flex items-center justify-center flex-shrink-0 ${card.color}`}>
                <i className={`${card.icon} text-base`}></i>
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-100 group-hover:text-indigo-300 transition-colors">
                    {card.title}
                  </h3>
                  <i className="fa-solid fa-arrow-right text-xs text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all"></i>
                </div>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{card.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          {t("welcomeArchitectureTitle")}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-300">
          <div className="space-y-1">
            <div className="font-bold text-indigo-400 flex items-center space-x-1.5">
              <i className="fa-solid fa-fingerprint"></i>
              <span>Streaming SHA-256 Deduplication</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              8KB buffered content hashing prevents duplicate storage bloat with constant memory overhead.
            </p>
          </div>
          <div className="space-y-1">
            <div className="font-bold text-emerald-400 flex items-center space-x-1.5">
              <i className="fa-solid fa-layer-group"></i>
              <span>Flexible Physical Layouts</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              Organize by format, category taxonomy, or chronological date trees portable across machines.
            </p>
          </div>
          <div className="space-y-1">
            <div className="font-bold text-purple-400 flex items-center space-x-1.5">
              <i className="fa-solid fa-cubes"></i>
              <span>Multi-Target Deployments</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              Ready for Tauri Desktop, WinUI 3, Kotlin Android, Docker, Kubernetes, Cloud VMs, and Serverless.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default React.memo(WelcomePage);
