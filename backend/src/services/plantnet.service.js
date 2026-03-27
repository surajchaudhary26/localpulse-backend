import FormData from "form-data";
import fetch from "node-fetch";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

export async function identifyPlantWithPlantNet(imageBuffer) {
  if (!env.PLANTNET_API_KEY) {
    throw new ApiError(500, "PlantNet API key missing");
  }

  const form = new FormData();
  form.append("images", imageBuffer, {
    filename: "plant.jpg",
  });

  const url = `${env.PLANTNET_API_ENDPOINT}?api-key=${env.PLANTNET_API_KEY}`;

  const res = await fetch(url, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    throw new ApiError(500, "PlantNet request failed");
  }

  const data = await res.json();

  const best = data?.results?.[0];

  if (!best) {
    throw new ApiError(404, "Plant not identified");
  }

  return {
    scientificName: best.species?.scientificNameWithoutAuthor,
    confidence: best.score,
  };
}
