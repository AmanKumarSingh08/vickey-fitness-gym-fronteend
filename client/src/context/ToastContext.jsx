import { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from "lucide-react";
const ToastContext = createContext(void 0);
const icons = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info
};
const styles = {
  success: "border-emerald-500/30 bg-emerald-50/90 dark:bg-emerald-500/10",
  error: "border-rose-500/30 bg-rose-50/90 dark:bg-rose-500/10",
  warning: "border-amber-500/30 bg-amber-50/90 dark:bg-amber-500/10",
  info: "border-brand-500/30 bg-brand-50/90 dark:bg-brand-500/10"
};
const iconColors = {
  success: "text-emerald-500",
  error: "text-rose-500",
  warning: "text-amber-500",
  info: "text-brand-500"
};
function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const toast = useCallback((type, title, message) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4e3);
  }, []);
  const dismiss = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));
  return <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 w-[360px] max-w-[calc(100vw-3rem)]">
        {toasts.map((t) => {
    const Icon = icons[t.type];
    return <div
      key={t.id}
      className={`glass-strong rounded-2xl border shadow-card p-4 flex items-start gap-3 animate-slide-in ${styles[t.type]}`}
    >
              <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${iconColors[t.type]}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">{t.title}</p>
                {t.message && <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">{t.message}</p>}
              </div>
              <button onClick={() => dismiss(t.id)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition">
                <X className="w-4 h-4" />
              </button>
            </div>;
  })}
      </div>
    </ToastContext.Provider>;
}
function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
export {
  ToastProvider,
  useToast
};
