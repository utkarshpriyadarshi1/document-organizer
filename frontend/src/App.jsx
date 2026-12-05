import React, { useState, useEffect, useCallback } from "react";
import appConfig from "../../app.config.json";
import { translate } from "./utils/translations";
import { Header } from "./components/layout/Header";
import { Sidebar } from "./components/layout/Sidebar";
import { WelcomePage } from "./components/welcome/WelcomePage";
import { SearchRegistry } from "./components/search/SearchRegistry";
import { WorkstationExplorer } from "./components/search/WorkstationExplorer";
import { IngestDocument } from "./components/ingest/IngestDocument";
import { WorkstationMonitor } from "./components/system/WorkstationMonitor";
import { HealthMetricsDashboard } from "./components/system/HealthMetricsDashboard";
import { CategoryMaster } from "./components/system/CategoryMaster";
import { BackupSync } from "./components/system/BackupSync";
import { WorkstationPreferences } from "./components/system/WorkstationPreferences";
import { PricingTiers } from "./components/pricing/PricingTiers";
import { HelpModal } from "./components/modals/HelpModal";
import { LogsModal } from "./components/modals/LogsModal";
import { ErrorBoundary } from "./components/common/ErrorBoundary";

/**
 * Root Application Component for Document Organizer Desktop Client.
 */
function App() {
  // Navigation & Sub-Tab State
  const [activeTab, setActiveTab] = useState("welcome");
  const [activeSearchSubTab, setActiveSearchSubTab] = useState("searchList");
  const [activeSystemSubTab, setActiveSystemSubTab] = useState("dashboard");

  // Locale & Theme State
  const [lang, setLang] = useState(() => localStorage.getItem("document_organizer_lang") || "en");
  const [theme, setTheme] = useState(() => localStorage.getItem("document_organizer_theme") || "dark");

  // Translation helper bound to current language
  const t = useCallback((key, params = {}) => translate(lang, key, params), [lang]);

  // System Preferences State
  const [preferences, setPreferences] = useState(() => {
    const saved = localStorage.getItem("document_organizer_preferences");
    const parsed = saved ? JSON.parse(saved) : {};
    return {
      defaultTab: parsed.defaultTab || "welcome",
      autoBackup: parsed.autoBackup !== undefined ? parsed.autoBackup : false,
      backupInterval: parsed.backupInterval || "24",
      dedupStrategy: parsed.dedupStrategy || "sha256",
      storageRoot: parsed.storageRoot || "C:\\Users\\user\\Documents\\" + appConfig.appName.toLowerCase() + "\\organized",
      ingestTmp: parsed.ingestTmp || "C:\\Users\\user\\Documents\\" + appConfig.appName.toLowerCase() + "\\uploads",
      folderLayout: parsed.folderLayout || "default",
      subscriptionTier: parsed.subscriptionTier || "freemium"
    };
  });

  const [activeTierId, setActiveTierId] = useState(() => {
    const saved = localStorage.getItem("document_organizer_tier");
    return saved || "freemium";
  });

  // Modals Visibility
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isLogsOpen, setIsLogsOpen] = useState(false);

  // In-app Execution Logs State
  const [appLogs, setAppLogs] = useState(() => [
    {
      timestamp: new Date().toISOString(),
      type: "info",
      message: `${appConfig.appName} Workstation Client initialized successfully.`
    },
    {
      timestamp: new Date().toISOString(),
      type: "info",
      message: "Loaded preferences and active theme from local storage."
    }
  ]);

  const addLog = useCallback((type, message) => {
    const timestamp = new Date().toISOString();
    setAppLogs(prev => [{ timestamp, type, message }, ...prev.slice(0, 499)]);
  }, []);

  // Backend Connectivity & Workspace Resources
  const [backendConnected, setBackendConnected] = useState(false);
  const [files, setFiles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [backupHistory, setBackupHistory] = useState([]);
  const [backupLogs, setBackupLogs] = useState([]);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [storageStats, setStorageStats] = useState(null);
  const [fileMetadata, setFileMetadata] = useState([]);
  const [selectedFileMeta, setSelectedFileMeta] = useState(null);

  // Title initialization
  useEffect(() => {
    document.title = `${appConfig.appName} - ${appConfig.subtitle}`;
  }, []);

  // Theme application
  useEffect(() => {
    localStorage.setItem("document_organizer_theme", theme);
    if (theme === "light") {
      document.documentElement.classList.add("light");
    } else {
      document.documentElement.classList.remove("light");
    }
  }, [theme]);

  // Language persistence
  useEffect(() => {
    localStorage.setItem("document_organizer_lang", lang);
  }, [lang]);

  // Set default tab on startup from preferences
  useEffect(() => {
    if (preferences.defaultTab) {
      setActiveTab(preferences.defaultTab);
    }
  }, []);

  // API Fetch Utilities
  const fetchPreferences = useCallback(() => {
    fetch("http://localhost:8080/api/preferences")
      .then(res => res.json())
      .then(data => {
        if (data) {
          setPreferences(prev => ({
            ...prev,
            defaultTab: data.defaultTab || prev.defaultTab,
            autoBackup: data.autoBackup === "true",
            backupInterval: data.backupInterval || prev.backupInterval,
            dedupStrategy: data.dedupStrategy || prev.dedupStrategy,
            storageRoot: data.storageRoot || prev.storageRoot,
            ingestTmp: data.ingestTmp || prev.ingestTmp,
            folderLayout: data.folderLayout || prev.folderLayout,
            subscriptionTier: data.subscriptionTier || prev.subscriptionTier
          }));
          if (data.subscriptionTier) {
            setActiveTierId(data.subscriptionTier);
            localStorage.setItem("document_organizer_tier", data.subscriptionTier);
          }
        }
      })
      .catch(err => console.error("Error fetching preferences:", err));
  }, []);

  const fetchCategories = useCallback(() => {
    fetch("http://localhost:8080/api/categories")
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(err => console.error("Error fetching categories:", err));
  }, []);

  const fetchFiles = useCallback(() => {
    fetch("http://localhost:8080/api/files/all")
      .then(res => res.json())
      .then(data => setFiles(data))
      .catch(err => console.error("Error fetching files:", err));
  }, []);

  const fetchBackupHistory = useCallback(() => {
    fetch("http://localhost:8080/api/backup/history")
      .then(res => res.json())
      .then(data => setBackupHistory(data))
      .catch(err => console.error("Error fetching backup history:", err));
  }, []);

  const fetchStorageStats = useCallback(() => {
    fetch("http://localhost:8080/api/files/storage-stats")
      .then(res => res.json())
      .then(data => setStorageStats(data))
      .catch(err => console.error("Error fetching storage stats:", err));
  }, []);

  const fetchFileMetadata = useCallback(() => {
    fetch("http://localhost:8080/api/files/metadata")
      .then(res => res.json())
      .then(data => setFileMetadata(data))
      .catch(err => console.error("Error fetching file metadata:", err));
  }, []);

  const syncAllData = useCallback(() => {
    addLog("info", "Syncing all workspace databases and telemetry metrics...");
    fetchPreferences();
    fetchCategories();
    fetchFiles();
    fetchBackupHistory();
    fetchStorageStats();
    fetchFileMetadata();
  }, [
    addLog,
    fetchPreferences,
    fetchCategories,
    fetchFiles,
    fetchBackupHistory,
    fetchStorageStats,
    fetchFileMetadata
  ]);

  // Initial connection ping
  useEffect(() => {
    addLog("info", "Pinging local Spring Boot REST API service...");
    fetch("http://localhost:8080/api/health")
      .then(res => {
        if (!res.ok) throw new Error("Unhealthy status");
        setBackendConnected(true);
        addLog("success", "Connected to local Spring Boot API server on port 8080 (SQLite active).");
        syncAllData();
      })
      .catch(() => {
        setBackendConnected(false);
        addLog("warning", "Local backend host offline. Switched workstation registry to Mock Sandbox.");
        // Seed initial Mock Sandbox Data
        setCategories([
          { id: 1, name: "Finance", subCategories: [{ id: 1, name: "Reports" }, { id: 2, name: "Invoices" }] },
          { id: 2, name: "Operations", subCategories: [{ id: 3, name: "Blueprints" }] },
          { id: 3, name: "Legal", subCategories: [{ id: 4, name: "Contracts" }] }
        ]);
        setFiles([
          { id: 1, fileName: "annual_report_2026.pdf", fileType: "application/pdf", fileSize: 1048576, category: "Finance", subCategory: "Reports", uploadDate: "2026-05-25", filePath: "organized/pdf/2026/05/annual_report_2026.pdf" },
          { id: 2, fileName: "office_layout.png", fileType: "image/png", fileSize: 2048576, category: "Operations", subCategory: "Blueprints", uploadDate: "2026-05-24", filePath: "organized/png/2026/05/office_layout.png" },
          { id: 3, fileName: "terms_and_conditions.docx", fileType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", fileSize: 512000, category: "Legal", subCategory: "Contracts", uploadDate: "2026-05-23", filePath: "organized/docx/2026/05/terms_and_conditions.docx" }
        ]);
        setBackupHistory([
          { id: 1, backupPath: "backups/backup_1716682490123", timestamp: "2026-05-25T12:00:00", status: "SUCCESS" }
        ]);
        setStorageStats({
          totalSpace: 256000000000,
          freeSpace: 120000000000,
          organizedSize: 3612500,
          uploadsSize: 1548200,
          uploadsCount: 2,
          organizedPath: "C:\\Users\\user\\Documents\\documentorganizer\\organized",
          uploadsPath: "C:\\Users\\user\\Documents\\documentorganizer\\uploads"
        });
        setFileMetadata([
          { id: 1, originalPath: "C:\\Downloads\\annual_report_2026.pdf", storedPath: "organized/pdf/2026/05/annual_report_2026.pdf", fileType: "pdf", year: "2026", month: "05", fileSize: 1048576, hash: "a3f5b9021876cd49b387ea1023a7" },
          { id: 2, originalPath: "C:\\Pictures\\office_layout.png", storedPath: "organized/png/2026/05/office_layout.png", fileType: "png", year: "2026", month: "05", fileSize: 2048576, hash: "f928e10398ab76d203cfeb9272d1" }
        ]);
      });
  }, [addLog, syncAllData]);

  // Tab Navigation Handler
  const handleTabChange = useCallback((tab, subTab = null) => {
    setActiveTab(tab);
    if (tab === "system" && subTab) {
      setActiveSystemSubTab(subTab);
    }
    if (tab === "search" && subTab) {
      setActiveSearchSubTab(subTab);
    }
    addLog("info", `Navigation route changed view to: ${tab.toUpperCase()}`);
  }, [addLog]);

  // Subscription Tier Selection Handler
  const handleSelectTier = useCallback(async (tierId) => {
    if (backendConnected) {
      const res = await fetch("http://localhost:8080/api/tiers/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tierId })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to update tier");
      }
    }
    setActiveTierId(tierId);
    localStorage.setItem("document_organizer_tier", tierId);
    setPreferences(prev => ({ ...prev, subscriptionTier: tierId }));
    addLog("success", `Subscription tier changed to: ${tierId.toUpperCase()}`);
  }, [backendConnected, addLog]);

  // File action handlers
  const handleOpenLocation = useCallback(async (id) => {
    if (!backendConnected) {
      addLog("info", `Simulating opening folder location for item #${id} (Mock Mode)`);
      return;
    }
    const res = await fetch(`http://localhost:8080/api/files/metadata/${id}/open-location`, { method: "POST" });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || "Failed to open folder location");
    }
    addLog("success", `Opened physical location for file #${id}`);
  }, [backendConnected, addLog]);

  const handleRunFile = useCallback(async (id) => {
    if (!backendConnected) {
      addLog("info", `Simulating launching file #${id} (Mock Mode)`);
      return;
    }
    const res = await fetch(`http://localhost:8080/api/files/metadata/${id}/run`, { method: "POST" });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || "Failed to launch file");
    }
    addLog("success", `Launched local file #${id}`);
  }, [backendConnected, addLog]);

  // Ingestion callback
  const handleFileIngested = useCallback((mockFile, mockMeta) => {
    if (mockFile) {
      setFiles(prev => [mockFile, ...prev]);
    }
    if (mockMeta) {
      setFileMetadata(prev => [mockMeta, ...prev]);
    }
    if (backendConnected) {
      fetchFiles();
      fetchStorageStats();
      fetchFileMetadata();
    }
  }, [backendConnected, fetchFiles, fetchStorageStats, fetchFileMetadata]);

  // WebSocket Backup routine
  const handleStartBackup = useCallback(() => {
    addLog("info", "Starting document physical storage cold backup pack...");
    setIsBackingUp(true);
    setBackupLogs([
      "[Client] Initializing document backup routine...",
      "[Client] Establishing WebSocket log sync at ws://localhost:8080/progress..."
    ]);

    if (!backendConnected) {
      setTimeout(() => {
        setBackupLogs(prev => [
          ...prev,
          "[Server] Connected to local backup broker successfully.",
          "[Server] Created destination folder organized/backups/backup_mock_1716682490.",
          "[Server] Hashing files for verification...",
          "[Server] Copying uploads/annual_report_2026.pdf ... Done.",
          "[Server] Copying uploads/office_layout.png ... Done.",
          "[Server] Database indices successfully packed.",
          "[Server] Backup completed successfully.",
          "[Client] WebSocket logs connection closed."
        ]);
        const mockRecord = {
          id: Date.now(),
          backupPath: "backups/backup_mock_" + Math.floor(Date.now() / 1000),
          timestamp: new Date().toISOString(),
          status: "SUCCESS"
        };
        setBackupHistory(prev => [mockRecord, ...prev]);
        setIsBackingUp(false);
        addLog("success", "Workstation cold backup pack created successfully (Mock Mode).");
      }, 1500);
      return;
    }

    try {
      const ws = new WebSocket("ws://localhost:8080/progress");

      ws.onopen = () => {
        setBackupLogs(prev => [...prev, "[Client] WebSocket connection established. Starting service..."]);
        fetch("http://localhost:8080/api/backup/create", { method: "POST" })
          .then(res => res.text())
          .then(result => {
            setBackupLogs(prev => [...prev, `[Result] ${result}`]);
            setIsBackingUp(false);
            fetchBackupHistory();
            fetchStorageStats();
            addLog("success", `Workspace cold backup completed: ${result}`);
          })
          .catch(err => {
            setBackupLogs(prev => [...prev, `[Error] Service request failed: ${err.message}`]);
            setIsBackingUp(false);
            addLog("error", `Backup pipeline failed: ${err.message}`);
          });
      };

      ws.onmessage = (event) => {
        setBackupLogs(prev => [...prev, `[Server] ${event.data}`]);
      };

      ws.onerror = () => {
        setBackupLogs(prev => [...prev, "[Error] WebSocket communication failure."]);
        addLog("error", "WebSocket connection failure during backup.");
        setIsBackingUp(false);
      };

      ws.onclose = () => {
        setBackupLogs(prev => [...prev, "[Client] WebSocket socket pipeline closed."]);
        setIsBackingUp(false);
        fetchBackupHistory();
      };
    } catch (err) {
      setBackupLogs(prev => [...prev, `[Error] WebSocket initialization failed: ${err.message}`]);
      setIsBackingUp(false);
    }
  }, [backendConnected, addLog, fetchBackupHistory, fetchStorageStats]);

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 font-sans select-none antialiased">
      {/* Titlebar Header */}
      <Header
        lang={lang}
        setLang={setLang}
        theme={theme}
        setTheme={setTheme}
        activeTierId={activeTierId}
        t={t}
        onOpenPricing={() => handleTabChange("pricing")}
        onOpenHealth={() => handleTabChange("system", "health")}
        onOpenPreferences={() => handleTabChange("system", "preferences")}
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenLogs={() => setIsLogsOpen(true)}
      />

      {/* Main App Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar Rail */}
        <Sidebar
          activeTab={activeTab}
          onTabChange={handleTabChange}
          backendConnected={backendConnected}
          onSyncData={syncAllData}
          t={t}
        />

        {/* Viewport Content Area */}
        <main className="flex-1 p-6 overflow-y-auto bg-slate-955/60 backdrop-blur-lg">
          <ErrorBoundary fallbackTitle="An error occurred rendering this tab">
            {/* WELCOME VIEW */}
            {activeTab === "welcome" && (
              <WelcomePage
                backendConnected={backendConnected}
                activeTierId={activeTierId}
                files={files}
                categories={categories}
                storageStats={storageStats}
                onNavigate={handleTabChange}
                onOpenHelp={() => setIsHelpOpen(true)}
                t={t}
              />
            )}

            {/* INGEST DOCUMENT VIEW */}
            {activeTab === "upload" && (
              <IngestDocument
                categories={categories}
                backendConnected={backendConnected}
                onFileIngested={handleFileIngested}
                addLog={addLog}
                t={t}
              />
            )}

            {/* SEARCH & BROWSE VIEW */}
            {activeTab === "search" && (
              <div className="space-y-4 animate-fadeIn flex flex-col h-full">
                {/* Search Sub-Tabs Header */}
                <div className="flex space-x-3 pb-2 border-b border-slate-800/80 mb-2 flex-shrink-0 select-none">
                  <button
                    onClick={() => setActiveSearchSubTab("searchList")}
                    className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all flex items-center space-x-2 border cursor-pointer ${
                      activeSearchSubTab === "searchList"
                        ? "bg-indigo-600/20 border-indigo-500/30 text-indigo-400 font-semibold"
                        : "border-transparent text-slate-400 hover:bg-slate-850/40 hover:text-slate-200"
                    }`}
                  >
                    <i className="fa-solid fa-magnifying-glass text-xs"></i>
                    <span>Search Registry</span>
                  </button>
                  <button
                    onClick={() => setActiveSearchSubTab("explorer")}
                    className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all flex items-center space-x-2 border cursor-pointer ${
                      activeSearchSubTab === "explorer"
                        ? "bg-indigo-600/20 border-indigo-500/30 text-indigo-400 font-semibold"
                        : "border-transparent text-slate-400 hover:bg-slate-850/40 hover:text-slate-200"
                    }`}
                  >
                    <i className="fa-solid fa-folder-tree text-xs"></i>
                    <span>Browse Workspace</span>
                  </button>
                </div>

                {activeSearchSubTab === "searchList" && (
                  <SearchRegistry
                    files={files}
                    setFiles={setFiles}
                    categories={categories}
                    backendConnected={backendConnected}
                    onOpenLocation={handleOpenLocation}
                    onRunFile={handleRunFile}
                    t={t}
                  />
                )}

                {activeSearchSubTab === "explorer" && (
                  <WorkstationExplorer
                    fileMetadata={fileMetadata}
                    selectedFileMeta={selectedFileMeta}
                    setSelectedFileMeta={setSelectedFileMeta}
                    onOpenLocation={handleOpenLocation}
                    onRunFile={handleRunFile}
                    t={t}
                  />
                )}
              </div>
            )}

            {/* SYSTEM MANAGEMENT VIEW */}
            {activeTab === "system" && (
              <div className="space-y-4 animate-fadeIn flex flex-col h-full">
                {/* System Hub Sub-Tabs Header */}
                <div className="flex flex-wrap gap-2 pb-2 border-b border-slate-800/80 mb-2 flex-shrink-0 select-none">
                  <button
                    onClick={() => setActiveSystemSubTab("dashboard")}
                    className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all flex items-center space-x-2 border cursor-pointer ${
                      activeSystemSubTab === "dashboard"
                        ? "bg-indigo-600/20 border-indigo-500/30 text-indigo-400 font-semibold"
                        : "border-transparent text-slate-400 hover:bg-slate-850/40 hover:text-slate-200"
                    }`}
                  >
                    <i className="fa-solid fa-chart-line text-xs"></i>
                    <span>Status & Telemetry</span>
                  </button>
                  <button
                    onClick={() => setActiveSystemSubTab("health")}
                    className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all flex items-center space-x-2 border cursor-pointer ${
                      activeSystemSubTab === "health"
                        ? "bg-indigo-600/20 border-indigo-500/30 text-indigo-400 font-semibold"
                        : "border-transparent text-slate-400 hover:bg-slate-850/40 hover:text-slate-200"
                    }`}
                  >
                    <i className="fa-solid fa-heart-pulse text-xs"></i>
                    <span>{t("healthNav")}</span>
                  </button>
                  <button
                    onClick={() => setActiveSystemSubTab("categories")}
                    className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all flex items-center space-x-2 border cursor-pointer ${
                      activeSystemSubTab === "categories"
                        ? "bg-indigo-600/20 border-indigo-500/30 text-indigo-400 font-semibold"
                        : "border-transparent text-slate-400 hover:bg-slate-850/40 hover:text-slate-200"
                    }`}
                  >
                    <i className="fa-solid fa-tags text-xs"></i>
                    <span>Taxonomies</span>
                  </button>
                  <button
                    onClick={() => setActiveSystemSubTab("backup")}
                    className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all flex items-center space-x-2 border cursor-pointer ${
                      activeSystemSubTab === "backup"
                        ? "bg-indigo-600/20 border-indigo-500/30 text-indigo-400 font-semibold"
                        : "border-transparent text-slate-400 hover:bg-slate-850/40 hover:text-slate-200"
                    }`}
                  >
                    <i className="fa-solid fa-database text-xs"></i>
                    <span>Backups</span>
                  </button>
                  <button
                    onClick={() => setActiveSystemSubTab("preferences")}
                    className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all flex items-center space-x-2 border cursor-pointer ${
                      activeSystemSubTab === "preferences"
                        ? "bg-indigo-600/20 border-indigo-500/30 text-indigo-400 font-semibold"
                        : "border-transparent text-slate-400 hover:bg-slate-850/40 hover:text-slate-200"
                    }`}
                  >
                    <i className="fa-solid fa-gear text-xs"></i>
                    <span>Preferences</span>
                  </button>
                </div>

                {activeSystemSubTab === "dashboard" && (
                  <WorkstationMonitor
                    files={files}
                    storageStats={storageStats}
                    t={t}
                  />
                )}

                {activeSystemSubTab === "health" && (
                  <HealthMetricsDashboard
                    backendConnected={backendConnected}
                    files={files}
                    categories={categories}
                    backupHistory={backupHistory}
                    storageStats={storageStats}
                    activeTierId={activeTierId}
                    t={t}
                  />
                )}

                {activeSystemSubTab === "categories" && (
                  <CategoryMaster
                    categories={categories}
                    setCategories={setCategories}
                    backendConnected={backendConnected}
                    fetchCategories={fetchCategories}
                    addLog={addLog}
                    t={t}
                  />
                )}

                {activeSystemSubTab === "backup" && (
                  <BackupSync
                    backupHistory={backupHistory}
                    backupLogs={backupLogs}
                    isBackingUp={isBackingUp}
                    onStartBackup={handleStartBackup}
                    t={t}
                  />
                )}

                {activeSystemSubTab === "preferences" && (
                  <WorkstationPreferences
                    preferences={preferences}
                    setPreferences={setPreferences}
                    storageStats={storageStats}
                    setStorageStats={setStorageStats}
                    backendConnected={backendConnected}
                    fetchStorageStats={fetchStorageStats}
                    fetchFileMetadata={fetchFileMetadata}
                    addLog={addLog}
                    t={t}
                  />
                )}
              </div>
            )}

            {/* PRICING TIERS VIEW */}
            {activeTab === "pricing" && (
              <PricingTiers
                activeTierId={activeTierId}
                onSelectTier={handleSelectTier}
                backendConnected={backendConnected}
                files={files}
                storageStats={storageStats}
                t={t}
              />
            )}
          </ErrorBoundary>
        </main>
      </div>

      {/* Dynamic Documentation & Help Modal */}
      <HelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        t={t}
      />

      {/* Terminal Application Logs Modal */}
      <LogsModal
        isOpen={isLogsOpen}
        onClose={() => setIsLogsOpen(false)}
        appLogs={appLogs}
        setAppLogs={setAppLogs}
        t={t}
      />
    </div>
  );
}

export default App;
