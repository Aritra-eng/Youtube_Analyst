import mongoose from "mongoose";

const THIRTY_DAYS_IN_SECONDS = 60 * 60 * 24 * 30;

const summarySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      default: "AI Summary",
      trim: true,
    },
    summary: {
      type: String,
      required: true,
    },
    keyPoints: {
      type: [String],
      default: [],
    },
    actionItems: {
      type: [String],
      default: [],
    },
  },
  { _id: false }
);

const qaSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
      trim: true,
    },
    answer: {
      type: String,
      required: true,
    },
    source: {
      type: String,
      enum: ["transcript", "general_ai"],
      default: "general_ai",
    },
  },
  { timestamps: true }
);

const videoSchema = new mongoose.Schema(
  {
    videoId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      default: "",
      trim: true,
    },
    thumbnail: {
      type: String,
      default: "",
      trim: true,
    },
    transcript: {
      type: String,
      required: true,
    },
    chunks: {
      type: [
        {
          chunkIndex: Number,
          text: String,
        },
      ],
      default: [],
    },
    summary: {
      type: summarySchema,
      required: true,
    },
    qaHistory: {
      type: [qaSchema],
      default: [],
    },
  },
  { timestamps: true }
);

videoSchema.index(
  { createdAt: 1 },
  {
    expireAfterSeconds: THIRTY_DAYS_IN_SECONDS,
    name: "delete_videos_after_30_days",
  }
);

export default mongoose.models.Video || mongoose.model("Video", videoSchema);
