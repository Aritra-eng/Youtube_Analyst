import { motion } from "framer-motion";

export default function LoadingState() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="premium-border glass-panel rounded-[2rem] p-6"
      aria-live="polite"
    >
      <div className="mb-6 flex items-center gap-3">
        <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-[#ff3158] via-[#7c5cff] to-[#24d6a5] p-[2px]">
          <div className="h-full w-full rounded-2xl bg-[#101426]">
            <div className="h-full w-full animate-pulse rounded-2xl bg-white/10" />
          </div>
        </div>
        <div>
          <p className="font-black text-white">Building your AI brief</p>
          <p className="text-sm text-slate-400">Extracting transcript, summarizing, and preparing Q&A memory.</p>
        </div>
      </div>
      <div className="space-y-4">
        <div className="shimmer h-5 w-8/12 rounded-full bg-white/10" />
        <div className="shimmer h-4 w-11/12 rounded-full bg-white/10" />
        <div className="shimmer h-4 w-full rounded-full bg-white/10" />
        <div className="grid gap-3 pt-3 sm:grid-cols-3">
          <div className="shimmer h-24 rounded-3xl bg-white/[0.06]" />
          <div className="shimmer h-24 rounded-3xl bg-white/[0.06]" />
          <div className="shimmer h-24 rounded-3xl bg-white/[0.06]" />
        </div>
      </div>
    </motion.section>
  );
}
