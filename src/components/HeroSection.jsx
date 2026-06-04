import { motion } from "framer-motion";
import { FiCpu, FiDatabase, FiMessageCircle, FiZap } from "react-icons/fi";

const stats = [
  { label: "Transcript", value: "AI-ready", icon: FiCpu },
  { label: "Q&A", value: "Contextual", icon: FiMessageCircle },
  { label: "Memory", value: "MongoDB", icon: FiDatabase },
];

export default function HeroSection() {
  return (
    <section className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 pb-8 pt-10 sm:px-6 lg:grid-cols-[1fr_0.78fr] lg:px-8 lg:pb-12 lg:pt-16">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="max-w-4xl"
      >
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-sm font-semibold text-slate-200 shadow-glass backdrop-blur-xl">
          <FiZap className="text-cyan-200" aria-hidden="true" />
          Youtube Analyst AI workspace
        </div>
        <h1 className="max-w-4xl text-4xl font-black leading-tight text-white sm:text-6xl lg:text-7xl">
          Turn YouTube videos into <span className="text-gradient">instant AI insights</span>
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
          Analyze transcripts, generate structured summaries, ask contextual questions, and keep every useful answer in your saved research history.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.1 }}
        className="premium-border glass-panel hidden rounded-[2rem] p-4 lg:block"
      >
        <div className="rounded-[1.5rem] border border-white/10 bg-[#070a17]/72 p-4">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-bold text-white">Insight pipeline</p>
            <span className="rounded-full bg-emerald-300/10 px-3 py-1 text-xs font-semibold text-emerald-100">
              Live
            </span>
          </div>
          <div className="space-y-3">
            {stats.map(({ label, value, icon: Icon }, index) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + index * 0.08 }}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-cyan-300/10 p-2 text-cyan-200">
                    <Icon aria-hidden="true" />
                  </div>
                  <span className="text-sm font-semibold text-slate-200">{label}</span>
                </div>
                <span className="text-sm text-slate-400">{value}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
