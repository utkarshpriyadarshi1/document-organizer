import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { formatBytesToMB, getFileIconClass } from "../../utils/formatters";
import { useDebounce } from "../../hooks/useDebounce";
import { useToast } from "../../context/ToastContext";

/**
 * Search Registry view with debounced multi-criteria query filters and mock mode support.
 */
export function SearchRegistry({
  files = [],
  setFiles,
  categories = [],
  backendConnected,
  onOpenLocation,
  onRunFile,
  t
}) {
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterSubCategory, setFilterSubCategory] = useState("");
  const [filterType, setFilterType] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Debounce the text query by 300ms to eliminate keystroke spam
  const debouncedQuery = useDebounce(searchQuery, 300);

  // Keep a reference to the initial/all files for client-side fallback in mock mode
  const initialFilesRef = useRef(files);
  useEffect(() => {
    if (!backendConnected && files.length > 0 && initialFilesRef.current.length === 0) {
      initialFilesRef.current = files;
    }
  }, [backendConnected, files]);

  // Derive subcategories for the selected filter category
  const availableSubCats = useMemo(() => {
    if (!filterCategory) return [];
    const cat = categories.find(c => c.name === filterCategory);
    return cat?.subCategories || [];
  }, [filterCategory, categories]);

  // Execute live search against backend or mock data
  const executeSearch = useCallback(async (query, category, subCategory, fileType, signal) => {
    setIsLoading(true);

    if (!backendConnected) {
      // Client-side mock filtering
      const base = initialFilesRef.current.length > 0 ? initialFilesRef.current : files;
      const lowerQuery = (query || "").toLowerCase();

      const filtered = base.filter(f => {
        const matchesQuery = !query ||
          f.fileName?.toLowerCase().includes(lowerQuery) ||
          f.description?.toLowerCase().includes(lowerQuery);
        const matchesCat = !category || f.category === category;
        const matchesSub = !subCategory || f.subCategory === subCategory;
        const matchesType = !fileType || (f.fileType && f.fileType.toLowerCase().includes(fileType.toLowerCase()));
        return matchesQuery && matchesCat && matchesSub && matchesType;
      });

      setFiles(filtered);
      setIsLoading(false);
      return;
    }

    try {
      const params = new URLSearchParams();
      if (query) params.append("query", query);
      if (category) params.append("category", category);
      if (subCategory) params.append("subCategory", subCategory);
      if (fileType) params.append("fileType", fileType);

      const res = await fetch(`http://localhost:8080/api/files/search?${params.toString()}`, { signal });
      if (!res.ok) throw new Error("Search request failed");
      const data = await res.json();
      setFiles(data);
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error("Search fetch error:", err);
        showToast("Failed to perform search: " + err.message, "error");
      }
    } finally {
      setIsLoading(false);
    }
  }, [backendConnected, files, setFiles, showToast]);

  // Trigger search on debounced query or filter change with AbortController
  useEffect(() => {
    const controller = new AbortController();
    executeSearch(debouncedQuery, filterCategory, filterSubCategory, filterType, controller.signal);

    return () => {
      controller.abort();
    };
  }, [debouncedQuery, filterCategory, filterSubCategory, filterType, executeSearch]);

  const handleOpenLoc = async (id) => {
    try {
      await onOpenLocation(id);
    } catch (err) {
      showToast(err.message || "Failed to open folder location", "error");
    }
  };

  const handleRun = async (id) => {
    try {
      await onRunFile(id);
    } catch (err) {
      showToast(err.message || "Failed to launch file", "error");
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-3xl font-extrabold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          {t("searchHeading")}
        </h2>
        <p className="text-slate-400 mt-1">{t("searchSub")}</p>
      </div>

      {/* Filters Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-900/40 border border-slate-800/80 p-3 rounded-xl shadow-md">
        <div className="relative">
          <input
            type="text"
            placeholder={t("searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-955 border border-slate-800 rounded-xl px-4 py-3 pl-9 text-sm focus:outline-none focus:border-indigo-500 transition-all text-slate-200"
          />
          <i className="fa-solid fa-magnifying-glass absolute left-3 top-3.5 text-slate-500 text-xs"></i>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-3 text-slate-400 hover:text-slate-200 text-xs p-1"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          )}
        </div>

        <select
          value={filterCategory}
          onChange={(e) => {
            setFilterCategory(e.target.value);
            setFilterSubCategory("");
          }}
          className="w-full bg-slate-955 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 text-slate-300"
        >
          <option value="">{t("allCategories")}</option>
          {categories.map(c => (
            <option key={c.id} value={c.name}>{c.name}</option>
          ))}
        </select>

        <select
          value={filterSubCategory}
          onChange={(e) => setFilterSubCategory(e.target.value)}
          disabled={!filterCategory}
          className="w-full bg-slate-955 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 text-slate-300 disabled:opacity-40"
        >
          <option value="">{t("allSubcategories")}</option>
          {availableSubCats.map(s => (
            <option key={s.id} value={s.name}>{s.name}</option>
          ))}
        </select>

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="w-full bg-slate-955 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 text-slate-300"
        >
          <option value="">{t("allTypes")}</option>
          <option value="pdf">{t("pdfDocs")}</option>
          <option value="png">{t("pngImages")}</option>
          <option value="jpg">{t("jpgImages")}</option>
          <option value="word">{t("wordFiles")}</option>
        </select>
      </div>

      {/* Results Header with Counts & Loading Indicator */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <span>
          Showing <strong className="text-slate-200">{files.length}</strong> indexed record{files.length === 1 ? "" : "s"}
        </span>
        {isLoading && (
          <span className="flex items-center space-x-1.5 text-indigo-400">
            <i className="fa-solid fa-spinner animate-spin text-xs"></i>
            <span>{t("searching")}</span>
          </span>
        )}
      </div>

      {/* Results List */}
      <div className="space-y-3">
        {files.length > 0 ? (
          files.map(file => (
            <div
              key={file.id}
              className="bg-slate-900/30 border border-slate-800 hover:border-slate-700/80 p-4 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-3 transition-all"
            >
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <i className={`${getFileIconClass(file.fileType || file.fileName)} text-sm`}></i>
                  <h4 className="font-bold text-slate-100">{file.fileName}</h4>
                </div>
                <p className="text-xs text-slate-500 font-mono">
                  Type: <span className="text-slate-400">{file.fileType || "unknown"}</span> | Size:{" "}
                  <span className="text-slate-400">{formatBytesToMB(file.fileSize)} MB</span> | Path:{" "}
                  <span className="text-indigo-400 truncate max-w-xs inline-block align-bottom">{file.filePath}</span>
                </p>
                {file.description && (
                  <p className="text-xs text-slate-400 italic bg-slate-955/50 px-3 py-1 rounded-lg border border-slate-850 inline-block font-sans">
                    {file.description}
                  </p>
                )}
              </div>

              <div className="flex items-center space-x-3 self-end md:self-center">
                <div className="text-right">
                  <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 rounded-full text-xs font-semibold uppercase">
                    {file.category || "General"}
                  </span>
                  {file.subCategory && (
                    <span className="block text-[10px] text-slate-500 mt-0.5 uppercase font-semibold">
                      {file.subCategory}
                    </span>
                  )}
                </div>

                <button
                  onClick={() => handleOpenLoc(file.id)}
                  title="Open in File Explorer"
                  className="bg-slate-850 hover:bg-slate-750 text-slate-300 p-2.5 rounded-xl transition-all cursor-pointer border border-slate-800"
                >
                  <i className="fa-solid fa-folder-closed text-xs"></i>
                </button>

                <button
                  onClick={() => handleRun(file.id)}
                  title="Run Local File"
                  className="bg-indigo-600 hover:bg-indigo-550 text-white p-2.5 rounded-xl transition-all shadow-md shadow-indigo-650/10 cursor-pointer"
                >
                  <i className="fa-solid fa-play text-[10px]"></i>
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12 text-slate-500 text-sm bg-slate-900/20 border border-slate-850/50 rounded-2xl">
            {t("noMatchingDocs")}
          </div>
        )}
      </div>
    </div>
  );
}

export default React.memo(SearchRegistry);

