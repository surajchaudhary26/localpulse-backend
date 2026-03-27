import { identifyPlantWithPlantNet } from "../services/plantnet.service.js";
import { getPlantDetails } from "../services/trefle.service.js";

export async function identifyPlant(req, res, next) {
  try {
    if (!req.file) {
      throw new ApiError(400, "Image required");
    }

    const plantnet = await identifyPlantWithPlantNet(req.file.buffer);

    const details = await getPlantDetails(plantnet.scientificName);

    return res.json({
      success: true,
      data: {
        plantName: plantnet.scientificName,
        confidence: plantnet.confidence,
        herbDetails: details,
      },
    });
  } catch (err) {
    next(err);
  }
}
