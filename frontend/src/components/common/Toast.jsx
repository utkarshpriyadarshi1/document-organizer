import React from "react";
import { useToast } from "../../context/ToastContext";

/**
 * Toast Container component rendering active notifications in the viewport corner.
 */
export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col space-y-2 pointer-events-none max-w-sm w-full">
      {toasts.map(toast => {
        let borderClass = "border-indigo-500/40 bg-slate-900/95 text-indigo-300";
        let iconClass = "fa-solid fa-circle-info text-indigo-400";

        if (toast.type === "success") {
          borderClass = "border-emerald-500/40 bg-slate-900/95 text-emerald-300";
          iconClass = "fa-solid fa-circle-check text-emerald-400";
        } else if (toast.type === "warning") {
          borderClass = "border-amber-500/40 bg-slate-900/95 text-amber-300";
          iconClass = "fa-solid fa-triangle-exclamation text-amber-400";
        } else if (toast.type === "error") {
          borderClass = "border-rose-500/40 bg-slate-900/95 text-rose-300";
          iconClass = "fa-solid fa-circle-xmark text-rose-400";
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between p-3.5 rounded-xl border shadow-2xl backdrop-blur-md animate-scaleUp transition-all ${borderClass}`}
          >
            <div className="flex items-center space-x-3">
              <i className={`${iconClass} text-base flex-shrink-0`}></i>
              <p className="text-xs font-medium text-slate-200 select-text leading-snug">
                {toast.message}
              </p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="ml-3 text-slate-400 hover:text-slate-100 p-1 rounded-lg transition-colors cursor-pointer"
            >
              <i className="fa-solid fa-xmark text-xs"></i>
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default ToastContainer;

