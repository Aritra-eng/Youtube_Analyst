import groq, { GROQ_MODEL } from "./groqService.js";
import retry from "async-retry";

const stripCodeFence = (value) => {
  return String(value)
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
};

const parseJsonContent = (content) => {
  const cleaned = stripCodeFence(content);

  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");

    if (firstBrace >= 0 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    }

    throw new Error("AI summary response was not valid JSON");
  }
};

const valueToText = (value) => {
  if (value == null) {
    return "";
  }

  if (typeof value === "string") {
    return value.trim();
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  if (Array.isArray(value)) {
    return value.map(valueToText).filter(Boolean).join("; ");
  }

  if (typeof value === "object") {
    const title = value.title || value.name || value.heading;
    const description = value.description || value.details || value.summary || value.text;

    if (title && description) {
      return `${valueToText(title)}: ${valueToText(description)}`;
    }

    if (title || description) {
      return valueToText(title || description);
    }

    return Object.entries(value)
      .map(([key, entryValue]) => {
        const text = valueToText(entryValue);
        return text ? `${key}: ${text}` : "";
      })
      .filter(Boolean)
      .join("; ");
  }

  return "";
};

const maybeParseArrayString = (value) => {
  if (typeof value !== "string") {
    return value;
  }

  const trimmed = stripCodeFence(value);

  if (!trimmed.startsWith("[") && !trimmed.startsWith("{")) {
    return value;
  }

  try {
    return JSON.parse(trimmed);
  } catch {
    return value;
  }
};

const normalizeStringArray = (value) => {
  const parsedValue = maybeParseArrayString(value);
  const values = Array.isArray(parsedValue) ? parsedValue : [parsedValue];

  return values
    .map(valueToText)
    .map((text) => text.replace(/^\s*[-*]\s*/, "").trim())
    .filter(Boolean);
};

export const normalizeSummary = (summary) => {
  const normalized = summary && typeof summary === "object" ? summary : {};
  const summaryText =
    valueToText(normalized.summary) ||
    valueToText(normalized.description) ||
    valueToText(normalized.overview);

  return {
    title: valueToText(normalized.title) || "AI Summary",
    summary: summaryText || "Summary unavailable.",
    keyPoints: normalizeStringArray(normalized.keyPoints || normalized.key_points || []),
    actionItems: normalizeStringArray(normalized.actionItems || normalized.action_items || []),
  };
};

export const summarizeChunk = async (chunk) => {
  const prompt = `
  Summarize this transcript chunk clearly:

  ${chunk}
  `;

  const completion = await retry(
    async () => {
      return await groq.chat.completions.create({
        messages: [
          {
            role: "user",
            content: prompt
          }
        ],
        model: GROQ_MODEL,
        temperature: 0.3
      });
    },
    {
      retries: 3
    }
  );

  return completion.choices[0].message.content;
};

export const generateFinalSummary = async (combinedSummary) => {
  const prompt = `
  Generate a final JSON response. Return only valid JSON.
  The keyPoints and actionItems fields must be arrays of strings.
  Do not put objects inside keyPoints or actionItems.

  Format:
  {
    "title": "",
    "summary": "",
    "keyPoints": [],
    "actionItems": []
  }

  Content:
  ${combinedSummary}
  `;

  const completion = await groq.chat.completions.create({
    messages: [
      {
        role: "user",
        content: prompt
      }
    ],
    model: GROQ_MODEL,
    temperature: 0.2,
    response_format: {
      type: "json_object"
    }
  });

  const parsedSummary = parseJsonContent(completion.choices[0].message.content);
  return normalizeSummary(parsedSummary);
};
