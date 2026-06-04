import { isDatabaseReady } from "../config/db.js";
import Video from "../models/Video.js";
import { answerQuestionFromTranscript } from "../services/qaService.js";
import { extractYoutubeVideoId } from "../services/transcriptService.js";
import { sanitizeQuestion } from "../utils/textCleaner.js";

const serializeVideo = (video) => ({
  id: video._id,
  videoId: video.videoId,
  url: video.url,
  title: video.title || video.summary?.title || "YouTube video",
  thumbnail: video.thumbnail,
  summary: video.summary,
  qaHistory: video.qaHistory || [],
  createdAt: video.createdAt,
  updatedAt: video.updatedAt,
});

const buildVideoLookup = (value) => {
  const clauses = [{ videoId: value }];

  if (value.match(/^[a-f\d]{24}$/i)) {
    clauses.push({ _id: value });
  }

  return { $or: clauses };
};

export const askQuestion = async (req, res, next) => {
  try {
    if (!isDatabaseReady()) {
      return res.status(503).json({
        success: false,
        error: "MongoDB is required for video Q&A. Set MONGO_URI and restart the backend.",
      });
    }

    const question = sanitizeQuestion(req.body.question);
    const lookupId = req.body.videoId || (req.body.url ? extractYoutubeVideoId(req.body.url) : "");

    if (!lookupId) {
      return res.status(400).json({
        success: false,
        error: "videoId or url is required",
      });
    }

    if (!question) {
      return res.status(400).json({
        success: false,
        error: "Question is required",
      });
    }

    const video = await Video.findOne(buildVideoLookup(lookupId));

    if (!video) {
      return res.status(404).json({
        success: false,
        error: "Analyze this video before asking questions.",
      });
    }

    const answer = await answerQuestionFromTranscript(
      video.transcript,
      question
    );

    video.qaHistory.push({
      question,
      answer: answer.answer,
      source: answer.source,
    });
    await video.save();

    const qaItem = video.qaHistory[video.qaHistory.length - 1];

    return res.status(201).json({
      success: true,
      videoId: video.videoId,
      data: qaItem,
      qaHistory: video.qaHistory,
    });
  } catch (error) {
    return next(error);
  }
};

export const getVideoHistory = async (req, res, next) => {
  try {
    if (!isDatabaseReady()) {
      return res.status(200).json({
        success: true,
        data: [],
        databaseReady: false,
      });
    }

    const videos = await Video.find({})
      .sort({ updatedAt: -1 })
      .limit(20)
      .select("videoId url title thumbnail summary qaHistory createdAt updatedAt");

    return res.status(200).json({
      success: true,
      databaseReady: true,
      data: videos.map(serializeVideo),
    });
  } catch (error) {
    return next(error);
  }
};

export const getVideoById = async (req, res, next) => {
  try {
    if (!isDatabaseReady()) {
      return res.status(503).json({
        success: false,
        error: "MongoDB is required to load saved videos.",
      });
    }

    const { videoId } = req.params;
    const video = await Video.findOne(buildVideoLookup(videoId));

    if (!video) {
      return res.status(404).json({
        success: false,
        error: "Saved video not found",
      });
    }

    return res.status(200).json({
      success: true,
      source: "database",
      videoId: video.videoId,
      data: video.summary,
      qaHistory: video.qaHistory,
      video: serializeVideo(video),
    });
  } catch (error) {
    return next(error);
  }
};
