import dotenv from "dotenv";

dotenv.config();

function requireEnv(name) {
  const value = process.env[name];
  if (!value || value.trim() === "") {
    console.error(`Missing required environment variable: ${name}`);
    process.exit(1);
  }
  return value;
}

export const env = {
  NODE_ENV: process.env.NODE_ENV || "development",

  PORT: process.env.PORT ? Number(process.env.PORT) : 5000,

  // REQUIRED
  MONGODB_URI: requireEnv("MONGODB_URI"),
  JWT_ACCESS_TOKEN_SECRET: requireEnv("JWT_ACCESS_TOKEN_SECRET"),
  CLIENT_URL: requireEnv("CLIENT_URL"),

  // Optional
  JWT_ACCESS_TOKEN_EXPIRES_IN: process.env.JWT_ACCESS_TOKEN_EXPIRES_IN || "15m",

  // AI 
  PLANTNET_API_KEY: process.env.PLANTNET_API_KEY || "",
  TREFLE_API_KEY: process.env.TREFLE_API_KEY || "",
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || "",

  PLANTNET_API_ENDPOINT:
    process.env.PLANTNET_API_ENDPOINT ||
    "https://my-api.plantnet.org/v2/identify/all",

  TREFLE_API_ENDPOINT:
    process.env.TREFLE_API_ENDPOINT || "https://trefle.io/api/v1/plants/search",

  GEMINI_MODEL: process.env.GEMINI_MODEL || "gemini-1.5-flash",
};
