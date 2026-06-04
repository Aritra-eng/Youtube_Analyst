import { YoutubeTranscript } from "youtube-transcript";

export const extractYoutubeVideoId = (videoUrl) => {
  try {
    const parsedUrl = new URL(videoUrl);

    if (parsedUrl.hostname.includes("youtu.be")) {
      return parsedUrl.pathname.replace("/", "");
    }

    if (parsedUrl.pathname.startsWith("/shorts/") || parsedUrl.pathname.startsWith("/embed/")) {
      return parsedUrl.pathname.split("/")[2];
    }

    return parsedUrl.searchParams.get("v") || videoUrl;
  } catch {
    return videoUrl;
  }
};

export const buildYoutubeThumbnail = (videoId) =>
  videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : "";

export const getTranscript = async (videoUrl) => {
  try {
    const transcript = await YoutubeTranscript.fetchTranscript(videoUrl);

    const text = transcript
      .map((item) => item.text)
      .join(" ");

    return text;

  } catch (error) {
    throw new Error("Transcript not available");
  }
};
