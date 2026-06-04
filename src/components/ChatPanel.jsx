import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FiLoader, FiMessageCircle, FiSend, FiUser } from "react-icons/fi";
import { SiYoutube } from "react-icons/si";
import MarkdownRenderer from "./MarkdownRenderer.jsx";

const formatMessageTime = (value) => {
  if (!value) return "";
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
};

const TypingIndicator = () => (
  <div className="flex items-center gap-1">
    {[0, 1, 2].map((item) => (
      <motion.span
        key={item}
        animate={{ opacity: [0.35, 1, 0.35], y: [0, -3, 0] }}
        transition={{ duration: 0.9, repeat: Infinity, delay: item * 0.12 }}
        className="h-2 w-2 rounded-full bg-cyan-200"
      />
    ))}
  </div>
);

export default function ChatPanel({
  disabled,
  messages,
  isLoading,
  error,
  disabledMessage = "Analyze a video to unlock Q&A.",
  onAsk,
}) {
  const [question, setQuestion] = useState("");
  const inputRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isLoading]);

  useEffect(() => {
    if (!disabled) inputRef.current?.focus();
  }, [disabled]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const cleanQuestion = question.trim();

    if (!cleanQuestion || disabled || isLoading) return;

    onAsk(cleanQuestion);
    setQuestion("");
  };

  return (
    <motion.section
      id="chat"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="premium-border glass-panel rounded-[2rem] p-5 sm:p-6"
      aria-labelledby="qa-title"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-cyan-300/10 p-3 text-cyan-200">
            <FiMessageCircle className="text-xl" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-200">Transcript chat</p>
            <h2 id="qa-title" className="mt-1 text-xl font-black text-white">Ask Youtube Analyst</h2>
            <p className="mt-1 text-sm text-slate-400">
              {disabled ? disabledMessage : "Answers prioritize transcript context and can fall back to AI knowledge."}
            </p>
          </div>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="summary-scroll mb-4 flex max-h-[32rem] min-h-[22rem] flex-col gap-5 overflow-y-auto rounded-3xl border border-white/10 bg-[#070a17]/76 p-4"
      >
        {!messages.length && (
          <div className="flex min-h-[18rem] items-center justify-center text-center">
            <div className="max-w-sm">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] text-cyan-200">
                <FiMessageCircle className="text-2xl" aria-hidden="true" />
              </div>
              <p className="text-sm font-bold text-white">Start a transcript-aware conversation</p>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Ask for definitions, decisions, objections, examples, or a deeper explanation of any point.
              </p>
            </div>
          </div>
        )}

        {messages.map((message, index) => (
          <motion.div
            key={message._id || `${message.createdAt}-${index}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="flex justify-end gap-3">
              <div className="max-w-[82%] rounded-3xl rounded-tr-md bg-cyan-300 px-4 py-3 text-sm font-semibold leading-6 text-slate-950">
                {message.question}
              </div>
              <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-cyan-300 text-slate-950">
                <FiUser aria-hidden="true" />
              </div>
            </div>
            <div className="flex gap-3">
              <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] text-red-100">
                <SiYoutube aria-hidden="true" />
              </div>
              <div className="max-w-[88%] rounded-3xl rounded-tl-md border border-white/10 bg-white/[0.06] px-4 py-3">
                <MarkdownRenderer content={message.answer} className="text-sm" />
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {message.createdAt && (
                    <p className="text-xs text-slate-500">{formatMessageTime(message.createdAt)}</p>
                  )}
                  {message.source && (
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      message.source === 'transcript' 
                        ? 'bg-emerald-300/20 text-emerald-200' 
                        : 'bg-purple-300/20 text-purple-200'
                    }`}>
                      {message.source === 'transcript' ? '📺 From Transcript' : '🌐 General Knowledge'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ))}

        {isLoading && (
          <div className="flex gap-3">
            <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] text-red-100">
              <SiYoutube aria-hidden="true" />
            </div>
            <div className="rounded-3xl rounded-tl-md border border-white/10 bg-white/[0.06] px-4 py-3 text-sm text-slate-300">
              <span className="inline-flex items-center gap-3">
                <TypingIndicator />
                Reading the transcript
              </span>
            </div>
          </div>
        )}
      </div>

      {error && (
        <p className="mb-3 rounded-2xl border border-red-300/20 bg-red-300/10 px-4 py-3 text-sm text-red-100">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="sticky bottom-4 flex flex-col gap-3 rounded-[1.65rem] border border-white/10 bg-[#070a17]/90 p-3 shadow-glass backdrop-blur-xl focus-within:border-cyan-300/60 sm:flex-row">
        <label htmlFor="video-question" className="sr-only">Question about the video</label>
        <input
          ref={inputRef}
          id="video-question"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          disabled={disabled || isLoading}
          placeholder={disabled ? "Analyze a video first" : "Ask a question about this video..."}
          className="min-h-12 flex-1 bg-transparent px-2 text-base text-white outline-none placeholder:text-slate-600 disabled:cursor-not-allowed"
        />
        <button
          type="submit"
          disabled={disabled || isLoading || !question.trim()}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-cyan-300 px-5 text-sm font-black text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? <FiLoader className="animate-spin" aria-hidden="true" /> : <FiSend aria-hidden="true" />}
          Send
        </button>
      </form>
    </motion.section>
  );
}
