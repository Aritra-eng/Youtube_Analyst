const YOUTUBE_URL_PATTERN =
  /^(https?:\/\/)?(www\.)?(youtube\.com\/(watch\?v=|shorts\/|embed\/)|youtu\.be\/)[A-Za-z0-9_-]{6,}([&?][^\s]*)?$/;

export const isValidYoutubeUrl = (value) => {
  const trimmedValue = value.trim();
  return YOUTUBE_URL_PATTERN.test(trimmedValue);
};

export const normalizeYoutubeUrl = (value) => value.trim();
