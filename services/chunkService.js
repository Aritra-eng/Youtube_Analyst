const chunkTranscript = (
  text = "",
  chunkSize = 3000
) => {

  if (!text || typeof text !== "string") {
    return [];
  }

  const chunks = [];

  for (
    let i = 0;
    i < text.length;
    i += chunkSize
  ) {

    chunks.push(
      text.slice(
        i,
        i + chunkSize
      )
    );
  }

  return chunks;
};

export default chunkTranscript;