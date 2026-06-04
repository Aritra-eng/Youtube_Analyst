import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FiClock, FiDatabase, FiInbox, FiMessageSquare, FiSearch } from "react-icons/fi";

const formatDate = (value) => {
  if (!value) return "Recently";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
};

export default function HistoryPanel({
  videos,
  activeVideoId,
  isLoading,
  databaseReady,
  onSelect,
}) {
  const [query, setQuery] = useState("");
  const filteredVideos = useMemo(() => {
    const cleanQuery = query.trim().toLowerCase();
    if (!cleanQuery) return videos;

    return videos.filter((video) => {
      const title = video.title || video.summary?.title || "";
      return `${title} ${video.url || ""}`.toLowerCase().includes(cleanQuery);
    });
  }, [query, videos]);

  return (
    <motion.aside
      id="history"
      initial={{ opacity: 0, x: 18 }}
      animate={{ opacity: 1, x: 0 }}
      className="premium-border glass-panel h-fit rounded-[2rem] p-5 lg:sticky lg:top-24"
      aria-labelledby="history-title"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-200">Memory</p>
          <h2 id="history-title" className="mt-1 text-xl font-black text-white">History</h2>
          <p className="mt-1 text-sm text-slate-400">Saved analyses and Q&A sessions</p>
        </div>
        <div className="rounded-2xl bg-emerald-300/10 p-3 text-emerald-200">
          <FiDatabase aria-hidden="true" />
        </div>
      </div>

      {!databaseReady && (
        <div className="mb-4 rounded-2xl border border-amber-300/20 bg-amber-300/10 px-4 py-3 text-sm leading-6 text-amber-100">
          MongoDB is not connected, so saved history is unavailable.
        </div>
      )}

      <div className="mb-4 flex items-center gap-2 rounded-2xl border border-white/10 bg-[#070a17]/76 px-3 focus-within:border-cyan-300/50">
        <FiSearch className="text-slate-500" aria-hidden="true" />
        <label htmlFor="history-search" className="sr-only">Search history</label>
        <input
          id="history-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search saved videos"
          className="min-h-11 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
        />
      </div>

      <div className="summary-scroll max-h-[44rem] space-y-3 overflow-y-auto pr-1">
        {isLoading &&
          [0, 1, 2].map((item) => (
            <div key={item} className="shimmer rounded-3xl border border-white/10 bg-white/[0.04] p-3">
              <div className="mb-3 h-28 rounded-2xl bg-white/10" />
              <div className="h-4 w-3/4 rounded-full bg-white/10" />
              <div className="mt-2 h-3 w-1/2 rounded-full bg-white/10" />
            </div>
          ))}

        {!isLoading && databaseReady && !filteredVideos.length && (
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 text-center">
            <FiInbox className="mx-auto mb-3 text-2xl text-slate-500" aria-hidden="true" />
            <p className="text-sm font-bold text-white">{videos.length ? "No matches found" : "No saved videos yet"}</p>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              {videos.length ? "Try another title or URL." : "Your analyzed videos will appear here."}
            </p>
          </div>
        )}

        {!isLoading &&
          filteredVideos.map((video, index) => {
            const isActive = video.videoId === activeVideoId;
            const title = video.title || video.summary?.title || "YouTube video";

            return (
              <motion.button
                type="button"
                key={video.id || video.videoId}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                onClick={() => onSelect(video)}
                className={`group w-full overflow-hidden rounded-3xl border text-left transition ${
                  isActive
                    ? "border-cyan-300/50 bg-cyan-300/10"
                    : "border-white/10 bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.07]"
                }`}
              >
                {video.thumbnail && (
                  <div className="relative">
                    <img
                      src={video.thumbnail}
                      alt=""
                      className="aspect-video w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#070a17] to-transparent" />
                  </div>
                )}
                <div className="p-3">
                  <p className="line-clamp-2 text-sm font-black leading-5 text-white">{title}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <FiClock aria-hidden="true" />
                      {formatDate(video.updatedAt || video.createdAt)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <FiMessageSquare aria-hidden="true" />
                      {video.qaHistory?.length || 0}
                    </span>
                  </div>
                  <div className="mt-3 h-1 rounded-full bg-white/10">
                    <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#ff3158] via-[#7c5cff] to-[#24d6a5]" />
                  </div>
                </div>
              </motion.button>
            );
          })}
      </div>
    </motion.aside>
  );
}
