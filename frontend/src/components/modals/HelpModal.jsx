import React, { useState, useEffect, useRef } from "react";
import appConfig from "../../../../app.config.json";

/**
 * Help Modal with dynamic tab switching and client-side markdown caching.
 */
export function HelpModal({
  isOpen,
  onClose,
  t
}) {
  const [activeHelpTab, setActiveHelpTab] = useState("introduction");
  const [helpContent, setHelpContent] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // In-memory cache for markdown help topics
  const cacheRef = useRef({});

  useEffect(() => {
    if (!isOpen) return;

    if (cacheRef.current[activeHelpTab]) {
      setHelpContent(cacheRef.current[activeHelpTab]);
      return;
    }

    setIsLoading(true);
    fetch(`/help/${activeHelpTab}.md`)
      .then(res => {
        if (!res.ok) throw new Error("Help guide not found on workstation.");
        return res.text();
      })
      .then(text => {
        cacheRef.current[activeHelpTab] = text;
        setHelpContent(text);
      })
      .catch(err => {
        setHelpContent(`### Documentation\nFailed to fetch help topic.\n\nError: ${err.message}`);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [activeHelpTab, isOpen]);

  const renderMarkdown = (text) => {
    if (!text) return null;
    const lines = text.split("\n");
    return (
      <div className="space-y-2">
        {lines.map((line, idx) => {
          if (line.startsWith("#### ")) {
            return (
              <h5 key={idx} className="text-xs font-bold text-indigo-400 mt-3 mb-1.5">
                {line.substring(5)}
              </h5>
            );
          }
          if (line.startsWith("### ")) {
            return (
              <h4 key={idx} className="text-sm font-bold text-indigo-400 mt-4 mb-2">
                {line.substring(4)}
              </h4>
            );
          }
          if (line.startsWith("## ")) {
            return (
              <h3 key={idx} className="text-base font-bold text-indigo-400 mt-5 mb-2">
                {line.substring(3)}
              </h3>
            );
          }
          if (line.startsWith("# ")) {
            return (
              <h2 key={idx} className="text-lg font-extrabold text-indigo-300 mt-5 mb-2">
                {line.substring(2)}
              </h2>
            );
          }
          if (line.startsWith("- ")) {
            return (
              <li key={idx} className="ml-4 list-disc text-xs text-slate-350 my-1">
                {line.substring(2)}
              </li>
            );
          }
          if (line.trim() === "") return <div key={idx} className="h-2" />;
          return (
            <p key={idx} className="text-xs text-slate-300 my-1 leading-relaxed">
              {line}
            </p>
          );
        })}
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 max-w-3xl w-full shadow-2xl animate-scaleUp text-slate-100 flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex justify-between items-center pb-4 border-b border-slate-800 mb-6 flex-shrink-0">
          <h3 className="text-xl font-bold flex items-center space-x-2.5">
            <i className="fa-solid fa-circle-question text-indigo-400"></i>
            <span>{appConfig.appName} {t("helpTitle")}</span>
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 text-lg hover:bg-slate-800 px-2.5 py-1 rounded-lg transition-all cursor-pointer"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {/* Content Layout */}
        <div className="flex flex-1 overflow-hidden min-h-[350px]">
          {/* Sidebar */}
          <div className="w-48 border-r border-slate-800 pr-4 flex flex-col space-y-1.5 flex-shrink-0">
            {[
              { id: "introduction", label: "Introduction" },
              { id: "categories", label: "Category Master" },
              { id: "ingest", label: "Ingest Guide" },
              { id: "explorer", label: "Explorer Guide" },
              { id: "backup", label: "Backup & Sync" }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveHelpTab(tab.id)}
                className={`text-left text-xs font-semibold px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                  activeHelpTab === tab.id
                    ? "bg-indigo-600/20 text-indigo-400 border border-indigo-500/25"
                    : "text-slate-400 hover:bg-slate-800/40 hover:text-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Dynamic Pane */}
          <div className="flex-1 overflow-y-auto pl-6 pr-2 scrollbar-thin">
            {isLoading ? (
              <div className="flex items-center justify-center h-full text-slate-500 text-xs space-x-2">
                <i className="fa-solid fa-spinner animate-spin text-indigo-400"></i>
                <span>Loading guide...</span>
              </div>
            ) : (
              renderMarkdown(helpContent)
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center pt-5 border-t border-slate-800 mt-6 flex-shrink-0">
          <a
            href="https://github.com/utkarshpriyadarshi1/e-dastavej/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-slate-800 hover:bg-slate-700 text-indigo-400 hover:text-indigo-300 p-2.5 rounded-xl transition-colors cursor-pointer border border-slate-700/60"
            title={t("githubReportBtn")}
          >
            <i className="fa-solid fa-bug text-sm"></i>
          </a>
          <button
            onClick={onClose}
            className="bg-indigo-600 hover:bg-indigo-550 text-white font-bold px-6 py-2.5 rounded-xl text-xs transition-all shadow-lg shadow-indigo-650/20 cursor-pointer"
          >
            {t("helpBtnDismiss")}
          </button>
        </div>
      </div>
    </div>
  );
}

export default React.memo(HelpModal);
