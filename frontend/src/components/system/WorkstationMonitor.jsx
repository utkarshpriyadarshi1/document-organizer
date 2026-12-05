import React, { useMemo } from "react";
import { formatBytesToMB, formatBytesToGB, formatDate } from "../../utils/formatters";

/**
 * Workstation Monitor displaying real-time telemetry, disk capacity, and recent file changes.
 */
export function WorkstationMonitor({
  files = [],
  storageStats,
  t
}) {
  // Storage utilization metrics calculated once when storageStats changes
  const driveMetrics = useMemo(() => {
    if (!storageStats) {
      return {
        totalGB: "0",
        freeGB: "0",
        usedGB: "0",
        usedPercent: 0,
        organizedMB: "0.00",
        uploadsMB: "0.00"
      };
    }
    const total = storageStats.totalSpace || 0;
    const free = storageStats.freeSpace || 0;
    const used = Math.max(0, total - free);
    const percent = total > 0 ? Math.round((used / total) * 100) : 0;

    return {
      totalGB: formatBytesToGB(total),
      freeGB: formatBytesToGB(free),
      usedGB: formatBytesToGB(used),
      usedPercent: percent,
      organizedMB: formatBytesToMB(storageStats.organizedSize),
      uploadsMB: formatBytesToMB(storageStats.uploadsSize)
    };
  }, [storageStats]);

  const recentFiles = useMemo(() => {
    return files.slice(0, 8);
  }, [files]);

  return (
    <div className="space-y-5 animate-fadeIn">
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          {t("monitorHeading")}
        </h2>
        <p className="text-slate-400 mt-1">{t("monitorSub")}</p>
      </div>

      {/* Storage Sizing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Physical Hard Drive Size Card */}
        <div className="bg-slate-900/50 border border-slate-800/80 p-4 rounded-2xl shadow-lg relative overflow-hidden flex flex-col justify-between hover:border-indigo-500/40 hover:shadow-indigo-950/20 transition-all duration-300">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex justify-between items-center">
              <span>{t("localWorkstation")}</span>
              <i className="fa-solid fa-hard-drive text-indigo-400 text-xs"></i>
            </span>
            <div className="flex items-baseline space-x-1.5 mt-2">
              <span className="text-3xl font-black text-slate-100">{driveMetrics.usedGB}</span>
              <span className="text-xs font-bold text-slate-500">
                / {driveMetrics.totalGB} GB {t("storageUsed")}
              </span>
            </div>
          </div>
          <div className="mt-6">
            <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1">
              <span>{driveMetrics.freeGB} GB {t("storageFree")}</span>
              <span>{driveMetrics.usedPercent}% {t("storageUtilization")}</span>
            </div>
            <div className="w-full h-2.5 bg-slate-950 border border-slate-800/80 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, driveMetrics.usedPercent)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Local Folder Sizing Card */}
        <div className="bg-slate-900/50 border border-slate-800/80 p-4 rounded-2xl shadow-lg flex flex-col justify-between hover:border-indigo-500/40 hover:shadow-indigo-950/20 transition-all duration-300">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex justify-between items-center">
              <span>{t("storageDirSizing")}</span>
              <i className="fa-solid fa-folder-open text-indigo-400 text-xs"></i>
            </span>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-extrabold block">
                  {t("organizedFiles")}
                </span>
                <span className="text-xl font-bold text-indigo-400">
                  {driveMetrics.organizedMB} MB
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-extrabold block">
                  {t("tempIngests")}
                </span>
                <span className="text-xl font-bold text-indigo-400">
                  {driveMetrics.uploadsMB} MB
                </span>
              </div>
            </div>
          </div>
          <div className="text-[10px] text-slate-500 border-t border-slate-850 pt-3 mt-4">
            {t("indexingMsg")}
          </div>
        </div>

        {/* Diagnostics / Engine Card */}
        <div className="bg-slate-900/50 border border-slate-800/80 p-4 rounded-2xl shadow-lg flex flex-col justify-between hover:border-indigo-500/40 hover:shadow-indigo-950/20 transition-all duration-300">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex justify-between items-center">
              <span>{t("diagnostics")}</span>
              <i className="fa-solid fa-microchip text-indigo-400 text-xs"></i>
            </span>
            <div className="space-y-1.5 mt-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">{t("dbSystem")}:</span>
                <span className="font-semibold text-slate-300">{t("sqliteDb")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{t("dedupCheck")}:</span>
                <span className="font-semibold text-emerald-400">{t("dedupActive")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{t("workstationHost")}:</span>
                <span className="font-semibold text-slate-300">Local Loopback (127.0.0.1)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{t("jvmRuntime")}:</span>
                <span className="font-semibold text-slate-300">Java 17+ JVM</span>
              </div>
            </div>
          </div>
          <div className="text-[10px] text-slate-500 border-t border-slate-850 pt-3 mt-2 flex justify-between">
            <span>{t("indexSize", { count: files.length })}</span>
            <span className="text-indigo-400 font-bold">{t("secureLoopback")}</span>
          </div>
        </div>
      </div>

      {/* Physical Absolute Paths info */}
      {storageStats && (
        <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-4 font-mono text-[11px] text-slate-400 space-y-1 bg-gradient-to-r from-slate-950/20 to-transparent">
          <div>
            <span className="font-bold text-slate-500">{t("prefOrganizedRoot")}:</span>{" "}
            <span className="text-indigo-300 select-all">{storageStats.organizedPath}</span>
          </div>
          <div>
            <span className="font-bold text-slate-500">{t("prefIngestTmp")}:</span>{" "}
            <span className="text-slate-300 select-all">{storageStats.uploadsPath}</span>
          </div>
        </div>
      )}

      {/* Recent Files Table */}
      <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-4">
        <h3 className="text-base font-bold mb-3 flex items-center">
          <i className="fa-solid fa-clock-rotate-left text-indigo-400 mr-2 text-base"></i>
          <span>{t("recentChanges")}</span>
        </h3>
        {recentFiles.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-350">
              <thead className="bg-slate-900/70 text-slate-400 text-xs font-bold uppercase">
                <tr>
                  <th className="py-2.5 px-3 rounded-l-xl">{t("tableName")}</th>
                  <th className="py-2.5 px-3">{t("tableType")}</th>
                  <th className="py-2.5 px-3">{t("tableSize")}</th>
                  <th className="py-2.5 px-3">{t("tableCategory")}</th>
                  <th className="py-2.5 px-3">{t("tableSubcategory")}</th>
                  <th className="py-2.5 px-3 rounded-r-xl">{t("tableUploadDate")}</th>
                </tr>
              </thead>
              <tbody>
                {recentFiles.map((file) => (
                  <tr
                    key={file.id}
                    className="border-b border-slate-800/30 hover:bg-slate-900/40 transition-colors"
                  >
                    <td className="py-2.5 px-3 font-semibold text-slate-200">{file.fileName}</td>
                    <td className="py-2.5 px-3 font-mono text-xs text-slate-400">
                      {file.fileType || "unknown"}
                    </td>
                    <td className="py-2.5 px-3">{formatBytesToMB(file.fileSize)} MB</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 rounded-full text-xs font-medium">
                        {file.category || "General"}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-400">{file.subCategory || "General"}</td>
                    <td className="py-2.5 px-3 text-slate-500">
                      {formatDate(file.uploadDate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-10 text-slate-500 text-sm">{t("noIndexedDoc")}</div>
        )}
      </div>
    </div>
  );
}

export default React.memo(WorkstationMonitor);

