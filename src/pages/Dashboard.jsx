import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import FloatingAssistant from "../components/FloatingAssistant.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ErrorState from "../components/ErrorState.jsx";
import Footer from "../components/Footer.jsx";
import HeroSection from "../components/HeroSection.jsx";
import HistoryPanel from "../components/HistoryPanel.jsx";
import LoadingState from "../components/LoadingState.jsx";
import Navbar from "../components/Navbar.jsx";
import SummaryCard from "../components/SummaryCard.jsx";
import ToastNotification from "../components/ToastNotification.jsx";
import UrlInputCard from "../components/UrlInputCard.jsx";
import { useToast } from "../hooks/useToast.js";
import { analyzeYoutubeVideo, askVideoQuestion, getSavedVideo, getVideoHistory } from "../services/api.js";
import { analysisToClipboardText } from "../utils/analysisFormatter.js";
import { isValidYoutubeUrl, normalizeYoutubeUrl } from "../utils/validateYoutubeUrl.js";

export default function Dashboard() {
  const [url, setUrl] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [source, setSource] = useState("");
  const [currentVideo, setCurrentVideo] = useState(null);
  const [qaHistory, setQaHistory] = useState([]);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const [qaError, setQaError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isQaLoading, setIsQaLoading] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [databaseReady, setDatabaseReady] = useState(true);
  const { toast, showToast, clearToast } = useToast();

  const refreshHistory = async () => {
    setIsHistoryLoading(true);
    try {
      const result = await getVideoHistory();
      setHistory(result.videos);
      setDatabaseReady(result.databaseReady);
    } catch (historyError) {
      setDatabaseReady(false);
      showToast(historyError.message, "error");
    } finally {
      setIsHistoryLoading(false);
    }
  };

  useEffect(() => {
    refreshHistory();
  }, []);

  const handlePaste = async () => {
    try {
      const pastedText = await navigator.clipboard.readText();
      setUrl(pastedText);
      showToast("URL pasted from clipboard.", "info");
    } catch {
      showToast("Clipboard access was blocked by the browser.", "error");
    }
  };

  const handleAnalyze = async (event) => {
    event.preventDefault();
    const cleanUrl = normalizeYoutubeUrl(url);

    if (!cleanUrl) {
      setError("Please paste a YouTube video URL first.");
      showToast("A YouTube URL is required.", "error");
      return;
    }

    if (!isValidYoutubeUrl(cleanUrl)) {
      setError("Please enter a valid YouTube URL.");
      showToast("That does not look like a YouTube URL.", "error");
      return;
    }

    setError("");
    setQaError("");
    setAnalysis(null);
    setSource("");
    setCurrentVideo(null);
    setQaHistory([]);
    setIsLoading(true);

    try {
      const result = await analyzeYoutubeVideo(cleanUrl);

      if (!result.success || !result.analysis) {
        throw new Error(result.error || "The backend did not return a summary.");
      }

      setAnalysis(result.analysis);
      setSource(result.source);
      setCurrentVideo(result.video || { videoId: result.videoId, url: cleanUrl, title: result.analysis.title });
      setQaHistory(result.qaHistory || []);
      showToast(
        result.source === "database" ? "Loaded saved analysis from MongoDB." : "Summary generated successfully.",
        "success"
      );
      refreshHistory();
    } catch (apiError) {
      setError(apiError.message);
      showToast(apiError.message, "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAskQuestion = async (question) => {
    setQaError("");
    setIsQaLoading(true);

    try {
      const result = await askVideoQuestion({
        videoId: currentVideo?.videoId,
        url: currentVideo?.url || url,
        question,
      });

      if (!result.success || !result.message) {
        throw new Error(result.error || "The backend did not return an answer.");
      }

      setQaHistory(result.qaHistory?.length ? result.qaHistory : [...qaHistory, result.message]);
      showToast("Answer added to the Q&A history.", "success");
      refreshHistory();
    } catch (apiError) {
      setQaError(apiError.message);
      showToast(apiError.message, "error");
    } finally {
      setIsQaLoading(false);
    }
  };

  const handleSelectHistory = async (video) => {
    setError("");
    setQaError("");
    setIsLoading(true);

    try {
      const result = await getSavedVideo(video.videoId || video.id);

      if (!result.success || !result.analysis) {
        throw new Error(result.error || "Saved analysis could not be loaded.");
      }

      setUrl(result.video?.url || video.url || "");
      setAnalysis(result.analysis);
      setSource("database");
      setCurrentVideo(result.video || video);
      setQaHistory(result.qaHistory || []);
      showToast("Saved analysis loaded.", "success");
    } catch (apiError) {
      setError(apiError.message);
      showToast(apiError.message, "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(analysisToClipboardText(analysis));
      showToast("Summary copied to clipboard.", "success");
    } catch {
      showToast("Copy failed. Please select the text manually.", "error");
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-grid-fade bg-[length:42px_42px] opacity-35 [mask-image:linear-gradient(to_bottom,black,transparent_78%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[linear-gradient(90deg,rgba(255,49,88,0.14),rgba(124,92,255,0.12),rgba(36,214,165,0.12))] blur-3xl" />
      <Navbar />
      <main className="relative z-10">
        <HeroSection />
        <section className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:px-8">
          <div className="space-y-6">
            <UrlInputCard
              url={url}
              setUrl={setUrl}
              error={error && !isLoading ? error : ""}
              isLoading={isLoading}
              onAnalyze={handleAnalyze}
              onPaste={handlePaste}
            />

            <AnimatePresence mode="wait">
              {isLoading ? (
                <LoadingState key="loading" />
              ) : analysis ? (
                <SummaryCard key="summary" analysis={analysis} source={source} onCopy={handleCopySummary} />
              ) : error ? (
                <ErrorState key="error" message={error} onRetry={handleAnalyze} />
              ) : (
                <EmptyState key="empty" />
              )}
            </AnimatePresence>
          </div>

          <HistoryPanel
            videos={history}
            activeVideoId={currentVideo?.videoId}
            isLoading={isHistoryLoading}
            databaseReady={databaseReady}
            onSelect={handleSelectHistory}
          />
        </section>
      </main>

      <FloatingAssistant
        disabled={!analysis || !currentVideo?.videoId || !databaseReady}
        disabledMessage={
          !databaseReady
            ? "MongoDB must be connected for Q&A."
            : "Analyze a video to unlock Q&A."
        }
        messages={qaHistory}
        isLoading={isQaLoading}
        error={qaError}
        onAsk={handleAskQuestion}
      />
      <Footer />
      <ToastNotification toast={toast} onClose={clearToast} />
    </div>
  );
}
