import React, { useState } from "react";
import { formatBytesToMB } from "../../utils/formatters";
import { useToast } from "../../context/ToastContext";

/**
 * Workstation Preferences view for configuring system paths, layouts, and cache management.
 */
export function WorkstationPreferences({
  preferences,
  setPreferences,
  storageStats,
  setStorageStats,
  backendConnected,
  fetchStorageStats,
  fetchFileMetadata,
  addLog,
  t
}) {
  const { showToast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [isClearingCache, setIsClearingCache] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      localStorage.setItem("document_organizer_preferences", JSON.stringify(preferences));
      addLog("info", "Saved updated workstation preferences to localStorage.");

      if (backendConnected) {
        const body = {
          defaultTab: preferences.defaultTab,
          autoBackup: preferences.autoBackup ? "true" : "false",
          backupInterval: preferences.backupInterval,
          dedupStrategy: preferences.dedupStrategy,
          storageRoot: preferences.storageRoot,
          ingestTmp: preferences.ingestTmp,
          folderLayout: preferences.folderLayout || "default"
        };

        const res = await fetch("http://localhost:8080/api/preferences", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(body)
        });

        if (!res.ok) throw new Error("Backend synchronization failed");

        addLog("success", "Synchronized preferences with backend server.");
        fetchStorageStats?.();
        fetchFileMetadata?.();
      }

      showToast("Workstation preferences saved successfully", "success");
    } catch (err) {
      showToast(`Error saving preferences: ${err.message}`, "error");
      addLog("error", `Failed to sync preferences with backend: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleClearCache = async () => {
    if (isClearingCache) return;
    setIsClearingCache(true);
    addLog("info", "Clearing temporary uploads cache directory...");

    if (!backendConnected) {
      setTimeout(() => {
        setStorageStats(prev => ({
          ...prev,
          uploadsSize: 0,
          uploadsCount: 0
        }));
        showToast(t("cacheClearedLog") + " (Mock Mode)", "success");
        addLog("success", t("cacheClearedLog") + " (Mock Mode)");
        setIsClearingCache(false);
      }, 800);
      return;
    }

    try {
      const res = await fetch("http://localhost:8080/api/files/clear-cache", { method: "POST" });
      if (!res.ok) throw new Error("Failed to clear cache on server");
      const data = await res.json();
      showToast(`Temporary cache cleared. Purged ${data.deletedCount} files.`, "success");
      addLog("success", `Temporary cache folder cleared. Deleted ${data.deletedCount} files.`);
      fetchStorageStats?.();
    } catch (err) {
      showToast(`Failed to clear cache: ${err.message}`, "error");
      addLog("error", `Failed to clear cache: ${err.message}`);
    } finally {
      setIsClearingCache(false);
    }
  };

  return (
    <div className="max-w-2xl bg-slate-900/30 border border-slate-800/80 p-6 rounded-2xl backdrop-blur-md animate-fadeIn space-y-6 shadow-xl">
      <div>
        <h3 className="text-xl font-bold flex items-center space-x-2.5">
          <i className="fa-solid fa-sliders text-indigo-400"></i>
          <span>{t("prefTitle")}</span>
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Configure defaults, physical workspace directories, and cache controls.
        </p>
      </div>

      <div className="space-y-5">
        {/* Startup Tab */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            {t("prefLandingTab")}
          </label>
          <select
            value={preferences.defaultTab}
            onChange={(e) => setPreferences({ ...preferences, defaultTab: e.target.value })}
            className="w-full bg-slate-955 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 text-slate-200"
          >
            <option value="welcome">Welcome</option>
            <option value="search">Search & Browse</option>
            <option value="upload">Ingest Document</option>
            <option value="system">System Management</option>
            <option value="pricing">Plans & Pricing</option>
          </select>
        </div>

        {/* Deduplication Strategy */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            {t("prefDeduplication")}
          </label>
          <div className="flex items-center space-x-3 bg-slate-955 border border-slate-800 rounded-xl p-4">
            <input
              type="checkbox"
              id="dedup"
              checked={preferences.dedupStrategy === "sha256"}
              onChange={(e) =>
                setPreferences({
                  ...preferences,
                  dedupStrategy: e.target.checked ? "sha256" : "none"
                })
              }
              className="w-4 h-4 text-indigo-600 border-slate-800 rounded focus:ring-indigo-550 focus:ring-2 focus:ring-offset-slate-900 bg-slate-955"
            />
            <label htmlFor="dedup" className="text-sm text-slate-300 select-none cursor-pointer">
              {t("prefEnableDedup")}
            </label>
          </div>
        </div>

        {/* Folder Layout Structure */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            {t("folderLayoutLabel")}
          </label>
          <select
            value={preferences.folderLayout || "default"}
            onChange={(e) => setPreferences({ ...preferences, folderLayout: e.target.value })}
            className="w-full bg-slate-955 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 text-slate-200"
          >
            <option value="default">{t("folderLayoutDefault")}</option>
            <option value="category">{t("folderLayoutCategory")}</option>
            <option value="chronological">{t("folderLayoutChronological")}</option>
          </select>
          <span className="text-[10px] text-slate-500 mt-1.5 block">
            {t("folderLayoutHelp")}
          </span>
        </div>

        {/* Cache Statistics Section */}
        <div className="bg-slate-955/40 border border-slate-800 rounded-xl p-4 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {t("cacheHeading")}
          </h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold block">
                {t("cacheSizeLabel")}
              </span>
              <span className="text-sm font-semibold text-slate-200">
                {formatBytesToMB(storageStats?.uploadsSize)} MB
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold block">
                {t("cacheCountLabel")}
              </span>
              <span className="text-sm font-semibold text-slate-200">
                {storageStats?.uploadsCount ?? 0}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClearCache}
            disabled={isClearingCache}
            className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 disabled:cursor-not-allowed hover:text-white text-slate-100 rounded-xl transition-colors cursor-pointer flex items-center justify-center font-bold text-xs space-x-2"
          >
            {isClearingCache ? (
              <>
                <i className="fa-solid fa-spinner animate-spin text-xs"></i>
                <span>Purging Temporary Files...</span>
              </>
            ) : (
              <>
                <i className="fa-solid fa-trash-can text-xs"></i>
                <span>{t("btnClearCache")}</span>
              </>
            )}
          </button>
        </div>

        {/* Paths Settings */}
        <div className="space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
            {t("prefStoragePaths")}
          </label>
          <div>
            <span className="text-[10px] text-slate-500 font-bold block mb-1">
              {t("prefOrganizedRoot")}
            </span>
            <input
              type="text"
              value={preferences.storageRoot}
              onChange={(e) => setPreferences({ ...preferences, storageRoot: e.target.value })}
              className="w-full bg-slate-955 border border-slate-800 rounded-xl px-4 py-2 text-xs font-mono focus:outline-none focus:border-indigo-500 text-slate-300"
            />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 font-bold block mb-1">
              {t("prefIngestTmp")}
            </span>
            <input
              type="text"
              value={preferences.ingestTmp}
              onChange={(e) => setPreferences({ ...preferences, ingestTmp: e.target.value })}
              className="w-full bg-slate-955 border border-slate-800 rounded-xl px-4 py-2 text-xs font-mono focus:outline-none focus:border-indigo-500 text-slate-300"
            />
          </div>
        </div>

        {/* Backup Settings */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              {t("prefAutoBackup")}
            </label>
            <div className="flex items-center space-x-2 h-[46px] px-3 bg-slate-955 border border-slate-800 rounded-xl">
              <input
                type="checkbox"
                id="autoSync"
                checked={preferences.autoBackup}
                onChange={(e) => setPreferences({ ...preferences, autoBackup: e.target.checked })}
                className="w-3.5 h-3.5 text-indigo-600 border-slate-800 rounded focus:ring-indigo-550"
              />
              <label htmlFor="autoSync" className="text-xs text-slate-300 select-none cursor-pointer">
                {t("prefAutoBackup")}
              </label>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              {t("prefBackupInterval")}
            </label>
            <select
              value={preferences.backupInterval}
              disabled={!preferences.autoBackup}
              onChange={(e) => setPreferences({ ...preferences, backupInterval: e.target.value })}
              className="w-full bg-slate-955 border border-slate-800 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-indigo-500 text-slate-200 disabled:opacity-40"
            >
              <option value="1">Every Hour</option>
              <option value="4">Every 4 Hours</option>
              <option value="12">Every 12 Hours</option>
              <option value="24">Every 24 Hours</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-800">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="bg-indigo-600 hover:bg-indigo-550 disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-xl text-xs transition-colors shadow-lg shadow-indigo-650/20 cursor-pointer flex items-center space-x-2"
        >
          {isSaving ? (
            <>
              <i className="fa-solid fa-spinner animate-spin"></i>
              <span>Saving...</span>
            </>
          ) : (
            <span>{t("prefBtnSave")}</span>
          )}
        </button>
      </div>
    </div>
  );
}

export default React.memo(WorkstationPreferences);

