import fetch from "node-fetch";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

export async function getPlantDetails(scientificName) {
  if (!env.TREFLE_API_KEY) {
    throw new ApiError(500, "Trefle API key missing");
  }

  const url = `${env.TREFLE_API_ENDPOINT}?token=${env.TREFLE_API_KEY}&q=${encodeURIComponent(scientificName)}`;

  const res = await fetch(url);

  if (!res.ok) {
    throw new ApiError(500, "Trefle request failed");
  }

  const data = await res.json();
  const plant = data?.data?.[0];

  if (!plant) return null;

  return {
    name: plant.common_name,
    scientificName: plant.scientific_name,
    family: plant.family,
    image: plant.image_url,
  };
}
