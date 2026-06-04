import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiLoader, FiMessageCircle, FiSend, FiUser, FiX, FiMinus } from "react-icons/fi";
import { SiYoutube } from "react-icons/si";
import { MdSmartToy } from "react-icons/md";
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

export default function FloatingAssistant({
  disabled,
  messages,
  isLoading,
  error,
  disabledMessage = "Analyze a video to unlock Q&A.",
  onAsk,
}) {
  const [question, setQuestion] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const inputRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isLoading]);

  useEffect(() => {
    if (isOpen && !isMinimized && !disabled) inputRef.current?.focus();
  }, [isOpen, isMinimized, disabled]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const cleanQuestion = question.trim();

    if (!cleanQuestion || disabled || isLoading) return;

    onAsk(cleanQuestion);
    setQuestion("");
  };

  const toggleOpen = () => {
    setIsOpen(!isOpen);
    if (isMinimized) setIsMinimized(false);
  };

  const toggleMinimize = () => {
    setIsMinimized(!isMinimized);
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        onClick={toggleOpen}
        className={`fixed bottom-6 right-6 z-40 p-4 rounded-full shadow-lg transition-all ${
          isOpen
            ? "scale-0 opacity-0 pointer-events-none"
            : "scale-100 opacity-100"
        } ${disabled ? "bg-slate-600/50 cursor-not-allowed" : "bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500"}`}
        whileHover={disabled ? {} : { scale: 1.1 }}
        whileTap={disabled ? {} : { scale: 0.95 }}
      >
        <MdSmartToy className="text-2xl text-white" aria-hidden="true" />
        <span className="sr-only">Open video assistant</span>
      </motion.button>

      {/* Floating Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            className="fixed bottom-6 right-6 z-50 w-full max-w-md h-[600px] max-h-[85vh] flex flex-col rounded-3xl border border-white/20 bg-gradient-to-b from-slate-900/95 to-slate-950/95 shadow-2xl backdrop-blur-xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-3 flex-1">
                <div className="rounded-xl bg-cyan-300/10 p-2 text-cyan-200">
                  <MdSmartToy className="text-lg" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-cyan-200">
                    Video Assistant
                  </p>
                  <h2 className="text-sm font-black text-white">Ask Questions</h2>
                </div>
              </div>
              <div className="flex gap-2">
                <motion.button
                  onClick={toggleMinimize}
                  className="p-2 hover:bg-white/10 rounded-lg transition text-slate-400 hover:text-white"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  title={isMinimized ? "Expand" : "Minimize"}
                >
                  <FiMinus className="text-lg" aria-hidden="true" />
                </motion.button>
                <motion.button
                  onClick={toggleOpen}
                  className="p-2 hover:bg-white/10 rounded-lg transition text-slate-400 hover:text-white"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  title="Close"
                >
                  <FiX className="text-lg" aria-hidden="true" />
                </motion.button>
              </div>
            </div>

            {/* Messages Container - Hidden when minimized */}
            {!isMinimized && (
              <>
                <div
                  ref={scrollRef}
                  className="flex-1 overflow-y-auto px-4 py-4 space-y-4"
                >
                  {!messages.length && (
                    <div className="flex h-full items-center justify-center text-center">
                      <div className="max-w-xs">
                        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-cyan-200">
                          <FiMessageCircle className="text-xl" aria-hidden="true" />
                        </div>
                        <p className="text-xs font-bold text-white">Ask About This Video</p>
                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          {disabled
                            ? disabledMessage
                            : "Ask questions about the transcript or general topics."}
                        </p>
                      </div>
                    </div>
                  )}

                  {messages.map((message, index) => (
                    <motion.div
                      key={message._id || `${message.createdAt}-${index}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-2"
                    >
                      {/* User Message */}
                      <div className="flex justify-end gap-2">
                        <div className="max-w-[75%] rounded-2xl rounded-tr-md bg-cyan-300 px-3 py-2 text-xs font-semibold leading-5 text-slate-950">
                          {message.question}
                        </div>
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cyan-300 text-slate-950 text-sm">
                          <FiUser aria-hidden="true" />
                        </div>
                      </div>

                      {/* AI Response */}
                      <div className="flex gap-2">
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/[0.08] text-cyan-200 text-sm">
                          <MdSmartToy aria-hidden="true" />
                        </div>
                        <div className="max-w-[80%] rounded-2xl rounded-tl-md border border-white/10 bg-white/[0.06] px-3 py-2">
                          <MarkdownRenderer content={message.answer} className="text-xs leading-5" />
                          <div className="mt-1.5 flex flex-wrap items-center gap-1">
                            {message.createdAt && (
                              <p className="text-xs text-slate-500">{formatMessageTime(message.createdAt)}</p>
                            )}
                            {message.source && (
                              <span
                                className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
                                  message.source === "transcript"
                                    ? "bg-emerald-300/20 text-emerald-200"
                                    : "bg-purple-300/20 text-purple-200"
                                }`}
                              >
                                {message.source === "transcript" ? "📺 Transcript" : "🌐 Knowledge"}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}

                  {isLoading && (
                    <div className="flex gap-2">
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/[0.08] text-cyan-200 text-sm">
                        <MdSmartToy aria-hidden="true" />
                      </div>
                      <div className="rounded-2xl rounded-tl-md border border-white/10 bg-white/[0.06] px-3 py-2 text-xs text-slate-300">
                        <span className="inline-flex items-center gap-2">
                          <TypingIndicator />
                          Thinking...
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {error && (
                  <div className="px-4 py-2 rounded-lg border border-red-300/20 bg-red-300/10 text-xs text-red-100">
                    {error}
                  </div>
                )}

                {/* Input Form */}
                <form
                  onSubmit={handleSubmit}
                  className="border-t border-white/10 flex gap-2 p-3"
                >
                  <label htmlFor="floating-question" className="sr-only">
                    Question about the video
                  </label>
                  <input
                    ref={inputRef}
                    id="floating-question"
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                    disabled={disabled || isLoading}
                    placeholder={disabled ? "Analyze first" : "Ask here..."}
                    className="min-h-10 flex-1 bg-transparent px-2 text-xs text-white outline-none placeholder:text-slate-600 disabled:cursor-not-allowed"
                  />
                  <button
                    type="submit"
                    disabled={disabled || isLoading || !question.trim()}
                    className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg bg-cyan-300 px-3 text-xs font-bold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-60"
                    title="Send message"
                  >
                    {isLoading ? (
                      <FiLoader className="animate-spin" aria-hidden="true" />
                    ) : (
                      <FiSend aria-hidden="true" />
                    )}
                  </button>
                </form>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
