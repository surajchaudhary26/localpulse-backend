import fetch from "node-fetch";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL}:generateContent?key=${env.GEMINI_API_KEY}`;


export async function askGeminiHerbAssistant({
  herbName,
  herbDetails,
  history = [],
  question,
}) {
  if (!env.GEMINI_API_KEY) {
    throw new ApiError(500, "Gemini API key missing");
  }

  if (!question) {
    throw new ApiError(400, "Question required");
  }

  const herbContext = `
You are an expert herbal assistant.

Herb: ${herbName}

Details:
${JSON.stringify(herbDetails, null, 2)}

Answer clearly about:
- uses
- benefits
- precautions
- growing info
`;

  const contents = [
    {
      role: "user",
      parts: [{ text: herbContext }],
    },
    ...history.map((h) => ({
      role: h.role === "assistant" ? "model" : "user",
      parts: [{ text: h.content }],
    })),
    {
      role: "user",
      parts: [{ text: question }],
    },
  ];

  const res = await fetch(GEMINI_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 512,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("Gemini API error:", errText);
    throw new ApiError(500, "Gemini request failed");
  }

  const data = await res.json();

  const text =
    data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("\n") ||
    "No response generated.";

  return text;
}
