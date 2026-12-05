import React, { useState, useMemo } from "react";
import { useToast } from "../../context/ToastContext";

/**
 * Logs Modal displaying live application execution logs with filtering and export controls.
 */
export function LogsModal({
  isOpen,
  onClose,
  appLogs = [],
  setAppLogs,
  t
}) {
  const { showToast } = useToast();
  const [levelFilter, setLevelFilter] = useState("all");
  const [searchFilter, setSearchFilter] = useState("");

  const filteredLogs = useMemo(() => {
    return appLogs.filter(log => {
      const matchesLevel = levelFilter === "all" || log.type === levelFilter;
      const matchesSearch =
        !searchFilter ||
        log.message?.toLowerCase().includes(searchFilter.toLowerCase());
      return matchesLevel && matchesSearch;
    });
  }, [appLogs, levelFilter, searchFilter]);

  const handleCopyLogs = async () => {
    try {
      const text = appLogs
        .map(l => `[${l.timestamp}] [${(l.type || "INFO").toUpperCase()}] ${l.message}`)
        .join("\n");
      await navigator.clipboard.writeText(text);
      showToast("Logs copied to local clipboard!", "success");
    } catch {
      showToast("Failed to copy logs to clipboard", "error");
    }
  };

  const handleClear = () => {
    setAppLogs([
      {
        timestamp: new Date().toISOString(),
        type: "info",
        message: "Console execution logs cleared by workstation administrator."
      }
    ]);
    showToast("Execution logs cleared", "info");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 max-w-2xl w-full shadow-2xl animate-scaleUp text-slate-100 flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex justify-between items-center pb-4 border-b border-slate-800 mb-4 flex-shrink-0">
          <div className="flex items-center space-x-2.5">
            <i className="fa-solid fa-terminal text-indigo-400 text-lg"></i>
            <h3 className="text-xl font-bold">{t("logsTitle")}</h3>
            <span className="text-[10px] bg-slate-800 text-slate-400 font-mono px-2 py-0.5 rounded-full">
              {filteredLogs.length} events
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 text-lg hover:bg-slate-800 px-2.5 py-1 rounded-lg transition-all cursor-pointer"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {/* Filter bar */}
        <div className="flex items-center gap-2 mb-4 flex-shrink-0">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search logs..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full bg-slate-955 border border-slate-800 rounded-xl px-3 py-1.5 pl-8 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            />
            <i className="fa-solid fa-magnifying-glass absolute left-2.5 top-2.5 text-slate-500 text-[10px]"></i>
          </div>

          <div className="flex space-x-1 bg-slate-955 border border-slate-800 p-1 rounded-xl text-[10px] font-semibold">
            {["all", "info", "success", "warning", "error"].map(lvl => (
              <button
                key={lvl}
                onClick={() => setLevelFilter(lvl)}
                className={`px-2 py-1 rounded-lg uppercase cursor-pointer transition-colors ${
                  levelFilter === lvl
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Terminal Log Stream */}
        <div className="flex-1 overflow-y-auto font-mono text-[11px] bg-slate-955 border border-slate-800/80 rounded-2xl p-4 space-y-2 scrollbar-thin shadow-inner min-h-[300px]">
          {filteredLogs.map((log, index) => {
            let badgeClass = "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20";
            if (log.type === "success")
              badgeClass = "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
            if (log.type === "warning")
              badgeClass = "bg-amber-500/10 text-amber-400 border border-amber-500/20";
            if (log.type === "error")
              badgeClass = "bg-rose-500/10 text-rose-400 border border-rose-500/20";

            return (
              <div
                key={index}
                className="flex items-start space-x-2.5 hover:bg-slate-900/40 p-1.5 rounded-lg transition-all border border-transparent hover:border-slate-850/50"
              >
                <span className="text-slate-500 select-none whitespace-nowrap text-[10px]">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider flex-shrink-0 ${badgeClass}`}
                >
                  {log.type}
                </span>
                <span className="text-slate-300 break-all select-text">{log.message}</span>
              </div>
            );
          })}
          {filteredLogs.length === 0 && (
            <div className="text-center py-10 text-slate-500 text-xs italic">
              No log messages matching filter.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center pt-4 border-t border-slate-800 mt-4 flex-shrink-0">
          <button
            onClick={handleClear}
            className="bg-slate-800 hover:bg-slate-750 hover:text-rose-400 text-slate-400 font-bold px-4 py-2 rounded-xl text-xs transition-all cursor-pointer border border-transparent hover:border-slate-700/50"
          >
            {t("logsClear")}
          </button>
          <div className="flex space-x-2">
            <button
              onClick={handleCopyLogs}
              title={t("logsCopy")}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border border-transparent hover:border-slate-700/50 flex items-center space-x-1.5"
            >
              <i className="fa-solid fa-copy text-xs"></i>
              <span>{t("logsCopy")}</span>
            </button>
            <button
              onClick={onClose}
              className="bg-indigo-600 hover:bg-indigo-550 text-white font-bold px-5 py-2 rounded-xl text-xs transition-all shadow-lg shadow-indigo-650/20 cursor-pointer"
            >
              {t("logsDismiss")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default React.memo(LogsModal);

