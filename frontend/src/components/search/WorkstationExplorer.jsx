import React, { useState, useMemo, useCallback } from "react";
import { formatBytesToMB, getFileIconClass } from "../../utils/formatters";
import { useToast } from "../../context/ToastContext";

/**
 * Workstation Explorer component providing a physical folder browser
 * and local resource metadata inspector.
 */
export function WorkstationExplorer({
  fileMetadata = [],
  selectedFileMeta,
  setSelectedFileMeta,
  onOpenLocation,
  onRunFile,
  t
}) {
  const { showToast } = useToast();
  const [expandedFolders, setExpandedFolders] = useState({});
  const [isOpeningLoc, setIsOpeningLoc] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);

  /**
   * Build a structured tree from fileMetadata records.
   * Supports standard (type/year/month) or any nested storedPath.
   */
  const dirTree = useMemo(() => {
    const tree = {
      name: "organized",
      path: "organized",
      isFolder: true,
      children: {},
      files: []
    };

    if (!Array.isArray(fileMetadata)) return tree;

    fileMetadata.forEach(meta => {
      // Split path components (e.g., 'organized/pdf/2026/05/file.pdf')
      const rawPath = meta.storedPath || "";
      const parts = rawPath.replace(/^organized[\\/]/, "").split(/[\\/]/);
      const fileName = parts.pop() || meta.fileName || "unknown";

      let current = tree;
      let currentPath = "organized";

      // Traverse/create folder nodes
      parts.forEach(part => {
        currentPath += `/${part}`;
        if (!current.children[part]) {
          current.children[part] = {
            name: part,
            path: currentPath,
            isFolder: true,
            children: {},
            files: []
          };
        }
        current = current.children[part];
      });

      // Attach file metadata to the leaf folder
      current.files.push({
        ...meta,
        displayName: fileName
      });
    });

    return tree;
  }, [fileMetadata]);

  const toggleFolder = useCallback((folderPath) => {
    setExpandedFolders(prev => ({
      ...prev,
      [folderPath]: !prev[folderPath]
    }));
  }, []);

  const expandAll = useCallback(() => {
    const allPaths = {};
    const collectPaths = (node) => {
      if (node.path) allPaths[node.path] = true;
      Object.values(node.children || {}).forEach(collectPaths);
    };
    collectPaths(dirTree);
    setExpandedFolders(allPaths);
  }, [dirTree]);

  const collapseAll = useCallback(() => {
    setExpandedFolders({});
  }, []);

  const handleOpenLocationClick = async (id) => {
    if (!id || isOpeningLoc) return;
    setIsOpeningLoc(true);
    showToast(t("openingLocation"), "info", 2000);
    try {
      await onOpenLocation(id);
    } catch (err) {
      showToast(err.message || "Failed to open folder location", "error");
    } finally {
      setIsOpeningLoc(false);
    }
  };

  const handleRunFileClick = async (id) => {
    if (!id || isLaunching) return;
    setIsLaunching(true);
    showToast(t("launchingFile"), "info", 2000);
    try {
      await onRunFile(id);
    } catch (err) {
      showToast(err.message || "Failed to launch file", "error");
    } finally {
      setIsLaunching(false);
    }
  };

  /**
   * Recursive node renderer for directories and files.
   */
  const renderTreeNodes = (node, depth = 0) => {
    const childFolderNames = Object.keys(node.children || {}).sort();
    const hasChildren = childFolderNames.length > 0 || (node.files && node.files.length > 0);

    return (
      <div key={node.path || "root"} className="space-y-1.5 font-sans">
        {/* Render child folders */}
        {childFolderNames.map(folderName => {
          const childNode = node.children[folderName];
          const isExpanded = expandedFolders[childNode.path] ?? (depth === 0);

          return (
            <div key={childNode.path} className="space-y-1">
              <div
                onClick={() => toggleFolder(childNode.path)}
                className={`flex items-center space-x-2 text-xs font-bold rounded-lg py-1 px-2 cursor-pointer select-none transition-colors ${
                  depth === 0
                    ? "text-slate-200 hover:text-indigo-400 hover:bg-slate-850/50"
                    : "text-slate-350 hover:text-indigo-400 hover:bg-slate-850/40"
                }`}
                style={{ paddingLeft: `${Math.max(8, depth * 14)}px` }}
              >
                <i
                  className={`fa-solid ${
                    isExpanded ? "fa-folder-open text-indigo-400" : "fa-folder text-indigo-500"
                  } text-[11px] mr-1`}
                ></i>
                <span>{folderName}</span>
                <span className="text-[10px] text-slate-500 font-normal">
                  ({Object.keys(childNode.children).length + childNode.files.length})
                </span>
              </div>

              {/* Collapsible Children Container */}
              {isExpanded && (
                <div className="border-l border-slate-800 ml-3 pl-1">
                  {renderTreeNodes(childNode, depth + 1)}
                </div>
              )}
            </div>
          );
        })}

        {/* Render files at current depth */}
        {node.files && node.files.map(file => {
          const isSelected = selectedFileMeta?.id === file.id;
          return (
            <div
              key={file.id || file.storedPath}
              onClick={() => setSelectedFileMeta(file)}
              className={`flex items-center space-x-2 text-xs py-1.5 px-2.5 rounded-lg cursor-pointer transition-all ${
                isSelected
                  ? "bg-indigo-600/20 border border-indigo-500/40 text-indigo-300 font-semibold shadow-sm"
                  : "text-slate-400 hover:bg-slate-850/50 hover:text-slate-200 border border-transparent"
              }`}
              style={{ paddingLeft: `${Math.max(8, depth * 14)}px` }}
            >
              <i className={`${getFileIconClass(file.fileType || file.displayName)} text-[10px] mr-1 flex-shrink-0`}></i>
              <span className="truncate max-w-[180px]">{file.displayName}</span>
            </div>
          );
        })}
      </div>
    );
  };

  const hasFiles = fileMetadata && fileMetadata.length > 0;

  return (
    <div className="space-y-4 animate-fadeIn h-full flex flex-col justify-between">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-extrabold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            {t("explorerHeading")}
          </h2>
          <p className="text-slate-400 mt-1">{t("explorerSub")}</p>
        </div>

        {hasFiles && (
          <div className="flex space-x-2">
            <button
              onClick={expandAll}
              className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-indigo-400 hover:bg-slate-800 transition-all cursor-pointer"
            >
              {t("expandAll")}
            </button>
            <button
              onClick={collapseAll}
              className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-indigo-400 hover:bg-slate-800 transition-all cursor-pointer"
            >
              {t("collapseAll")}
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-5 flex-1 items-start">
        {/* Folder Directory Tree Panel */}
        <div className="md:col-span-2 bg-slate-900/40 border border-slate-800 rounded-2xl p-4 min-h-[480px] shadow-xl overflow-y-auto max-h-[500px] scrollbar-thin">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 pb-3 border-b border-slate-800 mb-4 flex items-center space-x-1.5">
            <i className="fa-solid fa-folder-tree text-indigo-400 mr-1.5"></i>
            <span>organized /</span>
            <span className="text-[10px] text-slate-500 font-normal ml-auto">
              {fileMetadata.length} files
            </span>
          </h3>

          {hasFiles ? (
            renderTreeNodes(dirTree)
          ) : (
            <div className="text-center py-12 text-slate-500 text-xs italic">
              {t("emptyFolderMsg")}
            </div>
          )}
        </div>

        {/* File Details Panel */}
        <div className="md:col-span-3 bg-slate-900/30 border border-slate-800/80 rounded-2xl p-5 min-h-[480px] shadow-xl flex flex-col justify-between">
          {selectedFileMeta ? (
            <div className="space-y-5 animate-fadeIn">
              <div className="pb-3 border-b border-slate-800 flex justify-between items-start">
                <div>
                  <span className="text-[10px] bg-indigo-500/10 text-indigo-400 font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                    {t("localMetadata")}
                  </span>
                  <h4 className="text-lg font-bold text-slate-100 mt-2 break-all">
                    {selectedFileMeta.storedPath ? selectedFileMeta.storedPath.split("/").pop() : "File Details"}
                  </h4>
                </div>
                <div className="text-right">
                  <span className="text-xs px-2.5 py-1 bg-slate-800 border border-slate-700/60 rounded-full font-mono text-indigo-400">
                    ID: {selectedFileMeta.id}
                  </span>
                </div>
              </div>

              <div className="space-y-3 text-xs text-slate-350">
                <div className="bg-slate-955/40 p-3 rounded-xl border border-slate-900">
                  <span className="text-[10px] text-slate-500 block uppercase font-bold mb-1">
                    {t("storedPath")}
                  </span>
                  <span className="font-mono text-indigo-400 break-all select-all">
                    {selectedFileMeta.storedPath}
                  </span>
                </div>

                <div className="bg-slate-955/40 p-3 rounded-xl border border-slate-900">
                  <span className="text-[10px] text-slate-500 block uppercase font-bold mb-1">
                    {t("originalPath")}
                  </span>
                  <span className="font-mono text-slate-400 break-all select-all">
                    {selectedFileMeta.originalPath || "-"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-955/40 p-3 rounded-xl border border-slate-900">
                    <span className="text-[10px] text-slate-500 block uppercase font-bold mb-0.5">
                      {t("fileSizing")}
                    </span>
                    <span className="font-semibold text-slate-200">
                      {formatBytesToMB(selectedFileMeta.fileSize, 3)} MB
                    </span>
                  </div>
                  <div className="bg-slate-955/40 p-3 rounded-xl border border-slate-900">
                    <span className="text-[10px] text-slate-550 block uppercase font-bold mb-0.5">
                      {t("formatExt")}
                    </span>
                    <span className="font-semibold uppercase text-slate-200">
                      {selectedFileMeta.fileType || "unknown"}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-955/40 p-3 rounded-xl border border-slate-900">
                  <span className="text-[10px] text-slate-500 block uppercase font-bold mb-1">
                    {t("dedupSig")}
                  </span>
                  <span className="font-mono text-slate-400 break-all select-all text-[11px]">
                    {selectedFileMeta.hash || "No signature"}
                  </span>
                </div>
              </div>

              <div className="pt-5 border-t border-slate-800 flex justify-end space-x-3">
                <button
                  onClick={() => handleOpenLocationClick(selectedFileMeta.id)}
                  disabled={isOpeningLoc}
                  title="Open folder in File Explorer"
                  className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center space-x-2 text-xs font-semibold"
                >
                  {isOpeningLoc ? (
                    <i className="fa-solid fa-spinner animate-spin text-indigo-400"></i>
                  ) : (
                    <i className="fa-solid fa-folder-closed"></i>
                  )}
                  <span>{t("btnOpenLocation")}</span>
                </button>

                <button
                  onClick={() => handleRunFileClick(selectedFileMeta.id)}
                  disabled={isLaunching}
                  title="Launch file with default system app"
                  className="bg-indigo-600 hover:bg-indigo-550 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-indigo-600/20 cursor-pointer flex items-center space-x-2 text-xs font-semibold"
                >
                  {isLaunching ? (
                    <i className="fa-solid fa-spinner animate-spin"></i>
                  ) : (
                    <i className="fa-solid fa-play text-[10px]"></i>
                  )}
                  <span>{t("btnRunFile")}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-slate-500 flex-1 space-y-2 p-12 text-center">
              <i className="fa-solid fa-folder-open text-slate-600 text-3xl mb-2"></i>
              <p className="text-xs italic max-w-xs">{t("selectFolderMsg")}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default React.memo(WorkstationExplorer);

