import React, { useState, useEffect } from "react";
import { formatBytesToMB, formatBytesToGB } from "../../utils/formatters";
import { useToast } from "../../context/ToastContext";

const DEFAULT_TIERS = [
  {
    id: "freemium",
    name: "Freemium",
    tagline: "Local-first personal document archiving",
    monthlyPriceUsd: 0,
    annualPriceUsd: 0,
    maxDocuments: 500,
    maxStorageBytes: 2 * 1024 * 1024 * 1024,
    highlighted: false,
    features: [
      "Up to 500 indexed documents",
      "2 GB local archive storage",
      "SHA-256 content deduplication",
      "Standard folder layout & bilingual UI (EN/HI)",
      "Standalone desktop (Tauri) + Mock Sandbox"
    ]
  },
  {
    id: "basic",
    name: "Basic",
    tagline: "Power users with expanding personal libraries",
    monthlyPriceUsd: 9,
    annualPriceUsd: 90,
    maxDocuments: 5000,
    maxStorageBytes: 25 * 1024 * 1024 * 1024,
    highlighted: false,
    features: [
      "Up to 5,000 indexed documents",
      "25 GB local or LAN storage quota",
      "Custom folder layouts (Category & Chronological)",
      "Cold backup snapshots with WebSocket telemetry",
      "Priority community & email support"
    ]
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "Workstations, teams, and automated telemetry",
    monthlyPriceUsd: 29,
    annualPriceUsd: 290,
    maxDocuments: 50000,
    maxStorageBytes: 250 * 1024 * 1024 * 1024,
    highlighted: true,
    features: [
      "Up to 50,000 indexed documents",
      "250 GB local, LAN, or cloud volume storage",
      "Automated scheduled cold backups",
      "Real-time Health & Metrics Dashboard + Actuator",
      "Docker & Cloud Server deployment templates"
    ]
  },
  {
    id: "max",
    name: "Max",
    tagline: "Unlimited enterprise scale across all platforms",
    monthlyPriceUsd: 79,
    annualPriceUsd: 790,
    maxDocuments: -1,
    maxStorageBytes: -1,
    highlighted: false,
    features: [
      "Unlimited indexed documents & storage",
      "Kubernetes multi-pod & Serverless Lambda adapters",
      "WinUI 3 native Windows & Kotlin Android clients",
      "Full execution audit log exports & PostgreSQL scale",
      "Dedicated SLA & enterprise configuration"
    ]
  }
];

/**
 * Pricing Tiers view presenting Freemium, Basic, Pro, and Max plans
 * with monthly/annual billing toggle and live quota tracking.
 */
export function PricingTiers({
  activeTierId = "freemium",
  onSelectTier,
  backendConnected,
  files = [],
  storageStats,
  t
}) {
  const { showToast } = useToast();
  const [tiers, setTiers] = useState(DEFAULT_TIERS);
  const [annualBilling, setAnnualBilling] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (!backendConnected) return;
    fetch("http://localhost:8080/api/tiers")
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setTiers(data);
        }
      })
      .catch(() => {});
  }, [backendConnected]);

  const activeTier = tiers.find(tier => tier.id === activeTierId) || tiers[0];
  const docsUsed = files.length;
  const storageUsed = storageStats?.organizedSize || 0;
  const docQuotaPct = activeTier.maxDocuments > 0
    ? Math.min(100, Math.round((docsUsed / activeTier.maxDocuments) * 100))
    : 0;

  const handlePlanChange = async (tierId) => {
    if (tierId === activeTierId || isUpdating) return;
    setIsUpdating(true);
    try {
      await onSelectTier(tierId);
      const chosen = tiers.find(item => item.id === tierId);
      showToast(`Switched workspace plan to ${chosen?.name || tierId}`, "success");
    } catch (err) {
      showToast(`Failed to switch tier: ${err.message}`, "error");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fadeIn">
      {/* Header + Billing Toggle */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            {t("pricingHeading")}
          </h2>
          <p className="text-slate-400 mt-1 text-sm">{t("pricingSub")}</p>
        </div>

        <div className="inline-flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 self-start">
          <button
            onClick={() => setAnnualBilling(false)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              !annualBilling ? "bg-indigo-600 text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {t("pricingMonthly")}
          </button>
          <button
            onClick={() => setAnnualBilling(true)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              annualBilling ? "bg-indigo-600 text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {t("pricingAnnual")}
          </button>
        </div>
      </div>

      {/* Active Plan Quota Summary */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            {t("pricingActiveUsage")}
          </span>
          <div className="flex items-center space-x-2 mt-1">
            <span className="text-sm font-bold text-slate-100">{activeTier.name} Plan</span>
            <span className="text-xs text-slate-400">
              • {docsUsed} / {activeTier.maxDocuments > 0 ? activeTier.maxDocuments.toLocaleString() : "Unlimited"} documents
            </span>
            <span className="text-xs text-slate-400">
              • {formatBytesToMB(storageUsed)} MB / {activeTier.maxStorageBytes > 0 ? `${formatBytesToGB(activeTier.maxStorageBytes, 0)} GB` : "Unlimited"}
            </span>
          </div>
        </div>
        {activeTier.maxDocuments > 0 && (
          <div className="w-full md:w-56">
            <div className="flex justify-between text-[10px] text-slate-400 mb-1">
              <span>Document Quota</span>
              <span>{docQuotaPct}%</span>
            </div>
            <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                style={{ width: `${docQuotaPct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* 4 Pricing Tier Cards: Freemium, Basic, Pro, Max */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {tiers.map(tier => {
          const isCurrent = tier.id === activeTierId;
          const displayPrice = annualBilling ? tier.annualPriceUsd : tier.monthlyPriceUsd;
          const periodLabel = annualBilling ? "/yr" : "/mo";

          return (
            <div
              key={tier.id}
              className={`rounded-2xl p-5 flex flex-col justify-between border transition-all ${
                tier.highlighted
                  ? "bg-gradient-to-b from-indigo-950/50 to-slate-900/60 border-indigo-500/60 shadow-xl shadow-indigo-950/30"
                  : "bg-slate-900/40 border-slate-800/80 hover:border-slate-700"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-extrabold text-slate-100">{tier.name}</h3>
                  {tier.highlighted && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      Popular
                    </span>
                  )}
                  {isCurrent && !tier.highlighted && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      Active
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-400 min-h-[32px]">{tier.tagline}</p>

                <div className="my-4 pb-4 border-b border-slate-800/80">
                  <div className="flex items-baseline space-x-1">
                    <span className="text-3xl font-black text-white">
                      ${displayPrice}
                    </span>
                    <span className="text-xs text-slate-400 font-semibold">
                      {displayPrice === 0 ? "forever" : periodLabel}
                    </span>
                  </div>
                  <div className="text-[11px] text-indigo-400 font-semibold mt-1">
                    {tier.maxDocuments > 0 ? `${tier.maxDocuments.toLocaleString()} docs` : "Unlimited docs"} •{" "}
                    {tier.maxStorageBytes > 0 ? `${formatBytesToGB(tier.maxStorageBytes, 0)} GB` : "Unlimited storage"}
                  </div>
                </div>

                <ul className="space-y-2.5 text-xs text-slate-300 mb-6">
                  {tier.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start space-x-2">
                      <i className="fa-solid fa-check text-emerald-400 text-[10px] mt-1 flex-shrink-0"></i>
                      <span className="leading-snug">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => handlePlanChange(tier.id)}
                disabled={isCurrent || isUpdating}
                className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isCurrent
                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 cursor-default"
                    : tier.highlighted
                    ? "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-600/20"
                    : "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/60"
                }`}
              >
                {isCurrent ? t("pricingCurrentPlan") : t("pricingSelectPlan")}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default React.memo(PricingTiers);
