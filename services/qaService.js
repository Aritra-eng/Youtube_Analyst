import groq, { GROQ_MODEL } from "./groqService.js";
import chunkTranscript from "./chunkService.js";

const stopWords = [
  "what",
  "is",
  "the",
  "a",
  "an",
  "did",
  "does",
  "about",
  "tell",
  "me",
  "how",
  "why",
  "when",
  "where",
  "who",
  "which",
  "was",
  "were",
  "are",
  "and",
  "or",
  "to",
  "of",
  "in",
];

const extractKeywords = (question = "") => {
  return String(question)
    .toLowerCase()
    .split(/\W+/)
    .filter((word) => word.length > 2 && !stopWords.includes(word));
};

const findRelevantChunks = (chunks, question) => {
  const keywords = extractKeywords(question);

  const scoredChunks = chunks.map((chunk) => {
    const lowerChunk = String(chunk || "").toLowerCase();
    let score = 0;

    keywords.forEach((keyword) => {
      if (lowerChunk.includes(keyword)) {
        score++;
      }
    });

    return { chunk, score };
  });

  return scoredChunks
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => item.chunk);
};

const isDecommissionedModelError = (error) => {
  return (
    error?.code === "model_decommissioned" ||
    error?.error?.code === "model_decommissioned" ||
    String(error?.message || "").toLowerCase().includes("decommissioned")
  );
};

const createGroqError = (error) => {
  if (isDecommissionedModelError(error)) {
    return new Error(
      `The configured Groq model is no longer supported. Update GROQ_MODEL in .env; current value is ${GROQ_MODEL}.`
    );
  }

  return error;
};

const answerQuestion = async (transcript, question) => {
  if (!transcript || typeof transcript !== "string") {
    return {
      source: "error",
      answer: "Transcript not available.",
    };
  }

  const chunks = chunkTranscript(transcript);
  const relevantChunks = findRelevantChunks(chunks, question);
  const context = relevantChunks.join("\n");
  const hasContext = relevantChunks.length > 0;

  const prompt = hasContext
    ? `
You are Youtube Analyst.

Answer using transcript first.

Transcript:
${context}

Question:
${question}
`
    : `
No relevant transcript found.

Answer normally using general knowledge.

Question:
${question}
`;

  try {
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      model: GROQ_MODEL,
      temperature: 0.2,
    });

    return {
      source: hasContext ? "transcript" : "general_ai",
      answer: completion.choices[0].message.content,
    };
  } catch (error) {
    throw createGroqError(error);
  }
};

export { answerQuestion };
