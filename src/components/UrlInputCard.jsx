import { motion } from "framer-motion";
import { FiCheckCircle, FiClipboard, FiLink, FiLoader, FiSearch } from "react-icons/fi";
import { isValidYoutubeUrl } from "../utils/validateYoutubeUrl.js";

export default function UrlInputCard({
  url,
  setUrl,
  error,
  isLoading,
  onAnalyze,
  onPaste,
}) {
  const hasUrl = Boolean(url.trim());
  const isValid = hasUrl && isValidYoutubeUrl(url.trim());

  return (
    <motion.section
      id="analyze"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.15 }}
      className="premium-border glass-panel rounded-[2rem] p-5 sm:p-7"
      aria-labelledby="analyze-form-title"
    >
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.24em] text-cyan-200">Command center</p>
          <h2 id="analyze-form-title" className="text-2xl font-black text-white">Analyze a YouTube video</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
            Paste a public video link and Youtube Analyst will extract the transcript, summarize it, and prepare Q&A.
          </p>
        </div>
        <div className="hidden rounded-2xl border border-white/10 bg-white/[0.06] p-3 text-cyan-200 sm:block">
          <FiLink className="text-xl" aria-hidden="true" />
        </div>
      </div>

      <form onSubmit={onAnalyze} className="space-y-4">
        <div className={`group rounded-[1.75rem] border bg-[#070a17]/78 p-3 transition ${
          error
            ? "border-red-300/40"
            : isValid
              ? "border-emerald-300/35"
              : "border-white/10 focus-within:border-cyan-300/60"
        }`}>
          <label htmlFor="youtube-url" className="mb-2 block px-2 text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
            YouTube URL
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="youtube-url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              disabled={isLoading}
              autoComplete="off"
              className="min-h-14 flex-1 bg-transparent px-2 text-base font-medium text-white outline-none placeholder:text-slate-600 disabled:cursor-not-allowed"
            />
            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={onPaste}
                disabled={isLoading}
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-white/10 px-4 text-sm font-bold text-slate-200 transition hover:border-white/20 hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FiClipboard aria-hidden="true" />
                Paste
              </motion.button>
              <motion.button
                whileHover={{ scale: isLoading ? 1 : 1.02 }}
                whileTap={{ scale: isLoading ? 1 : 0.98 }}
                type="submit"
                disabled={isLoading}
                className="animated-gradient inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#ff3158] via-[#7c5cff] to-[#24d6a5] px-6 text-sm font-black text-white shadow-glow transition disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isLoading ? <FiLoader className="animate-spin" aria-hidden="true" /> : <FiSearch aria-hidden="true" />}
                {isLoading ? "Analyzing" : "Analyze"}
              </motion.button>
            </div>
          </div>
        </div>

        <div className="min-h-6">
          {error ? (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-100"
            >
              {error}
            </motion.p>
          ) : isValid ? (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1.5 text-sm font-semibold text-emerald-100"
            >
              <FiCheckCircle aria-hidden="true" />
              Ready to analyze
            </motion.p>
          ) : (
            <p className="px-1 text-sm text-slate-500">Supports youtube.com, Shorts, embeds, and youtu.be links.</p>
          )}
        </div>
      </form>
    </motion.section>
  );
}
