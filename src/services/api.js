import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 180000,
});

const getErrorMessage = (error) => {
  if (error.response?.data?.error) return error.response.data.error;
  if (error.response?.data?.message) return error.response.data.message;
  if (error.response?.status === 404) return "This backend endpoint is not available yet.";
  if (error.code === "ECONNABORTED") return "The analysis took too long. Please try again.";
  if (error.code === "ERR_NETWORK") return "Could not reach the backend. Make sure the Express server is running.";
  return error.message || "Something went wrong while analyzing the video.";
};

const normalizeSummaryPayload = (payload) => {
  if (!payload) return null;

  if (typeof payload === "string") {
    return {
      title: "AI Summary",
      summary: payload,
      keyPoints: [],
      actionItems: [],
    };
  }

  return {
    title: payload.title || "AI Summary",
    summary: payload.summary || payload.text || "",
    keyPoints: Array.isArray(payload.keyPoints) ? payload.keyPoints : [],
    actionItems: Array.isArray(payload.actionItems) ? payload.actionItems : [],
    raw: payload,
  };
};

export const normalizeAnalysisResponse = (data) => {
  const payload = data?.data ?? data?.summary ?? data?.result ?? data;
  const analysis = normalizeSummaryPayload(payload);
  const video = data?.video || null;

  return {
    success: data?.success !== false && Boolean(analysis?.summary || analysis?.keyPoints?.length),
    source: data?.source || "ai",
    videoId: data?.videoId || video?.videoId || "",
    video,
    analysis,
    qaHistory: Array.isArray(data?.qaHistory) ? data.qaHistory : video?.qaHistory || [],
    error: data?.error || data?.message || "",
    raw: data,
  };
};

export const analyzeYoutubeVideo = async (url) => {
  try {
    const { data } = await api.post("/summarize", { url });
    return normalizeAnalysisResponse(data);
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};

export const askVideoQuestion = async ({ videoId, url, question }) => {
  try {
    const payload = videoId ? { videoId, question } : { url, question };
    const { data } = await api.post("/qa", payload);

    return {
      success: data?.success !== false,
      videoId: data?.videoId || videoId || "",
      message: data?.data,
      qaHistory: Array.isArray(data?.qaHistory) ? data.qaHistory : [],
      error: data?.error || "",
      raw: data,
    };
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};

export const getVideoHistory = async () => {
  try {
    const { data } = await api.get("/videos");

    return {
      success: data?.success !== false,
      databaseReady: data?.databaseReady !== false,
      videos: Array.isArray(data?.data) ? data.data : [],
      error: data?.error || "",
    };
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};

export const getSavedVideo = async (videoId) => {
  try {
    const { data } = await api.get(`/videos/${encodeURIComponent(videoId)}`);
    return normalizeAnalysisResponse(data);
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};

export default api;
