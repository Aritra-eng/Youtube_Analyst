import { motion } from "framer-motion";
import { FiAlertTriangle, FiRefreshCw } from "react-icons/fi";

export default function ErrorState({ message, onRetry }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="premium-border rounded-[2rem] border border-red-300/20 bg-red-300/10 p-6 shadow-glass"
      role="alert"
    >
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-300/10 text-red-100">
          <FiAlertTriangle className="text-xl" aria-hidden="true" />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-red-200">Analysis failed</p>
          <h2 className="mt-1 text-xl font-black text-white">Youtube Analyst hit a backend issue</h2>
          <p className="mt-2 text-sm leading-6 text-red-100">{message}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-red-100/20 px-4 text-sm font-bold text-red-50 transition hover:bg-red-100/10"
            >
              <FiRefreshCw aria-hidden="true" />
              Retry analysis
            </button>
          )}
        </div>
      </div>
    </motion.section>
  );
}
