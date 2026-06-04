import dotenv from "dotenv";
dotenv.config();

import Groq from "groq-sdk";

export const GROQ_MODEL = process.env.GROQ_MODEL || "llama-3.1-8b-instant";

const createGroq = () => {
  return new Groq({
    apiKey: process.env.GROQ_API_KEY,
  });
};

const groq = createGroq();

export default groq;

export const generateSummary = async (transcript) => {

  const response = await groq.chat.completions.create({
    model: GROQ_MODEL,

    messages: [
      {
        role: "system",
        content:
          "You summarize YouTube videos clearly and briefly."
      },
      {
        role: "user",
        content: `Summarize this video transcript in concise bullet points:\n\n${transcript}`
      }
    ],

    temperature: 0.3,
    max_tokens: 300,
  });

  return response.choices[0].message.content;
};
