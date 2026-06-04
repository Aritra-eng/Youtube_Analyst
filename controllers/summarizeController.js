import { isDatabaseReady } from "../config/db.js";
import Video from "../models/Video.js";
import chunkTranscript from "../services/chunkService.js";
import { generateFinalSummary, summarizeChunk } from "../services/summaryService.js";
import {
  buildYoutubeThumbnail,
  extractYoutubeVideoId,
  getTranscript,
} from "../services/transcriptService.js";

const createVideoResponse = (video, source) => ({
  success: true,
  source,
  videoId: video.videoId,
  data: video.summary,
  qaHistory: video.qaHistory || [],
  video: {
    id: video._id,
    videoId: video.videoId,
    url: video.url,
    title: video.title || video.summary?.title || "YouTube video",
    thumbnail: video.thumbnail,
    createdAt: video.createdAt,
    updatedAt: video.updatedAt,
  },
});

export const summarizeVideo = async (req, res, next) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({
        success: false,
        error: "Video URL is required",
      });
    }

    const videoId = extractYoutubeVideoId(url);

    if (isDatabaseReady()) {
      const existingVideo = await Video.findOne({ videoId });

      if (existingVideo) {
        return res.status(200).json(createVideoResponse(existingVideo, "database"));
      }
    }

    const transcript = await getTranscript(url);
    const chunks = chunkTranscript(transcript);

    if (!chunks.length) {
      return res.status(422).json({
        success: false,
        error: "Transcript is empty",
      });
    }

    const chunkSummaries = await Promise.all(chunks.map((chunk) => summarizeChunk(chunk)));
    const finalSummary = await generateFinalSummary(chunkSummaries.join("\n"));

    if (!isDatabaseReady()) {
      return res.status(200).json({
        success: true,
        source: "ai",
        videoId,
        data: finalSummary,
        qaHistory: [],
        video: {
          videoId,
          url,
          title: finalSummary.title || "YouTube video",
          thumbnail: buildYoutubeThumbnail(videoId),
        },
      });
    }

    const video = await Video.create({
      videoId,
      url,
      title: finalSummary.title || "YouTube video",
      thumbnail: buildYoutubeThumbnail(videoId),
      transcript,
      summary: finalSummary,
      qaHistory: [],
    });

    return res.status(201).json(createVideoResponse(video, "ai"));
  } catch (error) {
    return next(error);
  }
};
