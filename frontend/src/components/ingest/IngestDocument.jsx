import React, { useState, useCallback } from "react";
import { formatBytesToMB, getFileIconClass } from "../../utils/formatters";
import { useToast } from "../../context/ToastContext";

/**
 * Ingest Document view for uploading, organizing, and indexing files.
 */
export function IngestDocument({
  categories = [],
  backendConnected,
  onFileIngested,
  addLog,
  t
}) {
  const { showToast } = useToast();
  const [uploadFile, setUploadFile] = useState(null);
  const [description, setDescription] = useState("");
  const [selectedCatId, setSelectedCatId] = useState("");
  const [category, setCategory] = useState("");
  const [subCategory, setSubCategory] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const selectedCatObj = categories.find(c => c.id === parseInt(selectedCatId));
  const availableSubCategories = selectedCatObj ? selectedCatObj.subCategories : [];

  const handleCategoryChange = (catId) => {
    setSelectedCatId(catId);
    if (!catId) {
      setCategory("");
      setSubCategory("");
    } else {
      const catObj = categories.find(c => c.id === parseInt(catId));
      setCategory(catObj ? catObj.name : "");
      setSubCategory("");
    }
  };

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setUploadFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!uploadFile) {
      setUploadStatus("Please select a file first.");
      showToast("Please select a file first.", "warning");
      addLog("warning", "File upload aborted: No file selected.");
      return;
    }
    if (!category) {
      setUploadStatus("Please select a category.");
      showToast("Please select a category classification.", "warning");
      addLog("warning", "File upload aborted: No category specified.");
      return;
    }

    setIsSubmitting(true);
    setUploadStatus("Uploading to local Spring Boot SQLite service...");
    addLog("info", `Initiating file ingest routine for: ${uploadFile.name}...`);

    if (!backendConnected) {
      // Mock Sandbox Mode
      setTimeout(() => {
        const newFile = {
          id: Date.now(),
          fileName: uploadFile.name,
          filePath: `organized/${uploadFile.name.split('.').pop() || 'plain'}/2026/05/${uploadFile.name}`,
          fileType: uploadFile.type || "text/plain",
          fileSize: uploadFile.size,
          category: category,
          subCategory: subCategory || "General",
          description: description,
          uploadDate: new Date().toISOString().split("T")[0]
        };

        const newMeta = {
          id: Date.now(),
          originalPath: uploadFile.name,
          storedPath: `organized/${uploadFile.name.split('.').pop() || 'plain'}/2026/05/${uploadFile.name}`,
          fileType: uploadFile.name.split('.').pop() || "unknown",
          year: "2026",
          month: "05",
          fileSize: uploadFile.size,
          hash: "mock_sha256_" + Math.random().toString(16).substring(2, 10)
        };

        onFileIngested(newFile, newMeta);
        setUploadStatus("File successfully stored and indexed! (Mock Mode)");
        showToast(`Ingested ${uploadFile.name} successfully (Mock Sandbox)`, "success");
        addLog("success", `Ingested resource: ${uploadFile.name} successfully (Mock Sandbox).`);

        setUploadFile(null);
        setDescription("");
        setSelectedCatId("");
        setCategory("");
        setSubCategory("");
        setIsSubmitting(false);
      }, 1200);
      return;
    }

    try {
      const formData = new FormData();
      formData.append("file", uploadFile);
      formData.append("description", description);
      formData.append("category", category);
      formData.append("subCategory", subCategory || "General");

      const res = await fetch("http://localhost:8080/api/files/upload", {
        method: "POST",
        body: formData
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Upload failed");
      }

      setUploadStatus("File successfully stored and indexed!");
      showToast(`Ingested ${uploadFile.name} successfully and packed on disk.`, "success");
      addLog("success", `Ingested resource: ${uploadFile.name} successfully and packed on disk.`);

      setUploadFile(null);
      setDescription("");
      setSelectedCatId("");
      setCategory("");
      setSubCategory("");
      onFileIngested();
    } catch (err) {
      setUploadStatus("Error uploading file: " + err.message);
      showToast(`Failed to ingest file: ${err.message}`, "error");
      addLog("error", `Failed to ingest resource ${uploadFile.name}: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-4 animate-fadeIn">
      <div>
        <h2 className="text-3xl font-extrabold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          {t("ingestHeading")}
        </h2>
        <p className="text-slate-400 mt-1">{t("ingestSub")}</p>
      </div>

      <form onSubmit={handleUploadSubmit} className="space-y-5 bg-slate-900/30 border border-slate-800/80 p-5 rounded-2xl backdrop-blur-md shadow-xl">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            {t("selectFileLabel")}
          </label>
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-6 transition-all flex flex-col items-center justify-center cursor-pointer relative ${
              isDragging
                ? "border-indigo-500 bg-indigo-500/10 scale-[1.01]"
                : "border-slate-800 hover:border-indigo-500/50 bg-slate-955/40"
            }`}
          >
            <input
              type="file"
              disabled={isSubmitting}
              onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
              className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
            />
            {uploadFile ? (
              <div className="text-center">
                <i className={`${getFileIconClass(uploadFile.name)} text-3xl mb-2`}></i>
                <p className="text-sm font-semibold text-slate-200 mt-1">{uploadFile.name}</p>
                <p className="text-xs text-indigo-400 mt-0.5">{formatBytesToMB(uploadFile.size)} MB</p>
                <p className="text-[11px] text-slate-500 mt-2">Click or drop another file to replace</p>
              </div>
            ) : (
              <div className="text-center pointer-events-none">
                <i className="fa-solid fa-cloud-arrow-up text-3xl text-indigo-400 mb-2"></i>
                <p className="text-sm font-semibold mt-2 text-slate-300">
                  {t("dragDropMsg")}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {t("supportFormats")}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              {t("categoryLabel")}
            </label>
            <select
              value={selectedCatId}
              disabled={isSubmitting}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full bg-slate-955 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 text-slate-200"
            >
              <option value="">{t("selectCategory")}</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              {t("subcategoryLabel")}
            </label>
            <select
              value={subCategory}
              disabled={!selectedCatId || isSubmitting}
              onChange={(e) => setSubCategory(e.target.value)}
              className="w-full bg-slate-955 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 text-slate-200 disabled:opacity-40"
            >
              <option value="">{t("selectSubcategory")}</option>
              {availableSubCategories.map(s => (
                <option key={s.id} value={s.name}>{s.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            {t("descriptionLabel")}
          </label>
          <textarea
            value={description}
            disabled={isSubmitting}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t("descPlaceholder")}
            className="w-full bg-slate-955 border border-slate-800 rounded-xl px-4 py-3 text-sm h-24 focus:outline-none focus:border-indigo-500 resize-none text-slate-200"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-550 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center space-x-2 cursor-pointer text-white font-semibold text-sm"
        >
          {isSubmitting ? (
            <>
              <i className="fa-solid fa-spinner animate-spin text-sm"></i>
              <span>Ingesting & Hashing...</span>
            </>
          ) : (
            <>
              <i className="fa-solid fa-file-shield text-sm"></i>
              <span>{t("btnIndexStore")}</span>
            </>
          )}
        </button>

        {uploadStatus && (
          <div
            className={`p-3.5 rounded-xl text-xs font-medium ${
              uploadStatus.includes("successfully")
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                : "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
            }`}
          >
            {uploadStatus}
          </div>
        )}
      </form>
    </div>
  );
}

export default React.memo(IngestDocument);

