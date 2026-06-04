import { AnimatePresence, motion } from "framer-motion";
import { FiAlertTriangle, FiCheckCircle, FiInfo } from "react-icons/fi";
import { useEffect } from "react";

const icons = {
  success: FiCheckCircle,
  error: FiAlertTriangle,
  info: FiInfo,
};

const styles = {
  success: "border-emerald-300/30 bg-emerald-300/10 text-emerald-100",
  error: "border-red-300/30 bg-red-300/10 text-red-100",
  info: "border-cyan-300/30 bg-cyan-300/10 text-cyan-100",
};

export default function ToastNotification({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timeoutId = window.setTimeout(onClose, 3200);
    return () => window.clearTimeout(timeoutId);
  }, [toast, onClose]);

  const Icon = toast ? icons[toast.type] || FiInfo : FiInfo;

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: -16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -16, scale: 0.96 }}
          className={`fixed right-4 top-20 z-50 flex max-w-sm items-start gap-3 rounded-3xl border px-4 py-3 shadow-glass backdrop-blur-xl ${styles[toast.type] || styles.info}`}
          role="status"
        >
          <Icon className="mt-0.5 shrink-0 text-lg" aria-hidden="true" />
          <p className="text-sm font-medium">{toast.message}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
