/**
 * Formatting and icon resolution utilities for Document Organizer.
 */

/**
 * Format bytes into human-readable MB / GB strings.
 * @param {number} bytes - Number of bytes.
 * @param {number} [decimals=2] - Decimals to preserve.
 * @returns {string} Formatted size string.
 */
export function formatBytesToMB(bytes, decimals = 2) {
  if (!bytes || isNaN(bytes)) return "0.00";
  return (bytes / (1024 * 1024)).toFixed(decimals);
}

/**
 * Format bytes into human-readable GB.
 * @param {number} bytes - Number of bytes.
 * @param {number} [decimals=1] - Decimals to preserve.
 * @returns {string} Formatted size in GB.
 */
export function formatBytesToGB(bytes, decimals = 1) {
  if (!bytes || isNaN(bytes)) return "0.0";
  return (bytes / (1024 * 1024 * 1024)).toFixed(decimals);
}

/**
 * Resolve Font Awesome icon class based on file type or extension.
 * @param {string} fileType - MIME type or format extension.
 * @returns {string} FontAwesome icon class string.
 */
export function getFileIconClass(fileType = "") {
  const lower = fileType.toLowerCase();
  if (lower.includes("pdf")) return "fa-solid fa-file-pdf text-rose-400";
  if (lower.includes("image") || lower.includes("png") || lower.includes("jpg") || lower.includes("jpeg")) {
    return "fa-solid fa-file-image text-emerald-400";
  }
  if (lower.includes("word") || lower.includes("docx") || lower.includes("doc")) {
    return "fa-solid fa-file-word text-blue-400";
  }
  if (lower.includes("sheet") || lower.includes("excel") || lower.includes("xlsx") || lower.includes("xls")) {
    return "fa-solid fa-file-excel text-emerald-500";
  }
  if (lower.includes("text") || lower.includes("txt")) {
    return "fa-solid fa-file-lines text-slate-400";
  }
  return "fa-solid fa-file text-indigo-400";
}

/**
 * Format an ISO date or timestamp into a local readable string.
 * @param {string|Date} dateStr - Date string or instance.
 * @returns {string} Formatted date.
 */
export function formatDate(dateStr) {
  if (!dateStr) return "-";
  try {
    return new Date(dateStr).toLocaleDateString();
  } catch {
    return "-";
  }
}

