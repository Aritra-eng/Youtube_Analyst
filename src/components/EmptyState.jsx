import { motion } from "framer-motion";
import emptyAnalysis from "../assets/empty-analysis.svg";

export default function EmptyState() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="premium-border glass-panel rounded-[2rem] p-6 text-center"
    >
      <img
        src={emptyAnalysis}
        alt="Illustration of an AI video insight workspace"
        className="mx-auto mb-3 w-full max-w-xs opacity-90 sm:max-w-sm"
        loading="lazy"
      />
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-200">Ready when you are</p>
      <h2 className="mt-2 text-2xl font-black text-white">Your AI insight brief will appear here</h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-400">
        Paste a valid YouTube URL and Youtube Analyst will create a saved summary with transcript-aware Q&A.
      </p>
    </motion.section>
  );
}
