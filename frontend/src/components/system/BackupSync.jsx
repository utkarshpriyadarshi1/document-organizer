import React, { useRef, useEffect } from "react";
import { formatDate } from "../../utils/formatters";

/**
 * Backup & Sync view managing cold workstation backups and telemetry streaming.
 */
export function BackupSync({
  backupHistory = [],
  backupLogs = [],
  isBackingUp,
  onStartBackup,
  t
}) {
  const terminalEndRef = useRef(null);

  // Auto-scroll terminal log to bottom when new logs arrive
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [backupLogs]);

  return (
    <div className="space-y-5 animate-fadeIn">
      <div>
        <h2 className="text-3xl font-extrabold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          {t("backupHeading")}
        </h2>
        <p className="text-slate-400 mt-1">{t("backupSub")}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Control Panel & Terminal */}
        <div className="md:col-span-2 space-y-6">
          {/* Backup Trigger Card */}
          <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl shadow-xl flex justify-between items-center backdrop-blur-md hover:border-indigo-500/30 transition-all">
            <div>
              <h3 className="font-bold text-slate-100 text-lg">{t("coldBackup")}</h3>
              <p className="text-slate-400 text-xs mt-1">{t("coldBackupSub")}</p>
            </div>
            <button
              onClick={onStartBackup}
              disabled={isBackingUp}
              className="px-5 py-3.5 bg-gradient-to-r from-emerald-600 to-indigo-650 hover:from-emerald-500 hover:to-indigo-550 disabled:from-slate-800 disabled:to-slate-800 text-white rounded-xl transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center space-x-2 font-bold text-xs"
            >
              {isBackingUp ? (
                <>
                  <i className="fa-solid fa-spinner animate-spin text-sm"></i>
                  <span>{t("backingUp")}</span>
                </>
              ) : (
                <>
                  <i className="fa-solid fa-cloud-arrow-up text-sm"></i>
                  <span>{t("btnStartBackup")}</span>
                </>
              )}
            </button>
          </div>

          {/* Terminal Logging Card */}
          <div className="bg-slate-900/30 border border-slate-800/80 p-4 rounded-2xl shadow-md">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-2">
                <i className="fa-solid fa-terminal text-indigo-400"></i>
                <span>{t("websocketTunnel")}</span>
              </span>
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isBackingUp ? "bg-emerald-500 animate-ping" : "bg-slate-600"
                }`}
              />
            </div>
            <div className="font-mono text-[11px] bg-slate-955 text-indigo-400 p-4 border border-slate-800 rounded-xl h-64 overflow-y-auto space-y-1.5 scrollbar-thin shadow-inner">
              {backupLogs.map((log, index) => (
                <div
                  key={index}
                  className={
                    log.startsWith("[Error]")
                      ? "text-rose-400 font-bold"
                      : log.startsWith("[Client]")
                      ? "text-slate-500"
                      : log.startsWith("[Result]")
                      ? "text-emerald-400 font-extrabold uppercase tracking-wide py-0.5"
                      : "text-indigo-300"
                  }
                >
                  {log}
                </div>
              ))}
              {backupLogs.length === 0 && (
                <div className="text-slate-600 italic">
                  Console terminal idle. Ready to start document pack.
                </div>
              )}
              <div ref={terminalEndRef} />
            </div>
          </div>
        </div>

        {/* History Column */}
        <div className="bg-slate-900/30 border border-slate-800/80 p-4 rounded-2xl shadow-md">
          <h3 className="font-bold text-xs text-slate-400 uppercase tracking-wider mb-4 flex items-center space-x-1.5">
            <i className="fa-solid fa-clock-rotate-left text-indigo-400"></i>
            <span>{t("backupHistory")}</span>
          </h3>
          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1 scrollbar-thin">
            {backupHistory.map(record => (
              <div
                key={record.id}
                className="bg-slate-955/40 border border-slate-850 p-3 rounded-xl space-y-1.5 hover:border-slate-800 transition-colors"
              >
                <div className="flex justify-between items-center">
                  <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded text-[10px] font-bold tracking-wide uppercase">
                    {record.status}
                  </span>
                  <span className="text-[10px] text-slate-500 font-medium">
                    {formatDate(record.timestamp)}
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-mono break-all">{record.backupPath}</p>
              </div>
            ))}
            {backupHistory.length === 0 && (
              <div className="text-center py-8 text-slate-500 text-xs italic">
                {t("noBackupHistory")}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default React.memo(BackupSync);

