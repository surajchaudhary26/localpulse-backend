import { ApiError } from '../utils/ApiError.js';
import { History } from '../models/History.js';
import { identifyPlantImage } from './plantnet.service.js';
import { getHerbDetails } from './trefle.service.js';

export async function identifyPlant({ userId, file, body }) {
  if (!file) {
    throw new ApiError(400, 'Image file is required');
  }

  const organs = Array.isArray(body?.organs)
    ? body.organs
    : body?.organs
    ? String(body.organs)
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean)
    : ['leaf'];

  const plantnetResult = await identifyPlantImage({
    buffer: file.buffer,
    filename: file.originalname,
    mimetype: file.mimetype,
    organs,
  });

  let herbDetails = null;
  try {
    herbDetails = await getHerbDetails(plantnetResult.plantName);
  } catch (err) {
    // Swallow Trefle-specific errors; core identification should still succeed.
    // Optionally log here.
  }

  const history = await History.create({
    user: userId,
    type: 'plant',
    input: {
      filename: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      body,
    },
    output: {
      plantName: plantnetResult.plantName,
      confidence: plantnetResult.confidence,
      herbDetails,
    },
    meta: {
      source: 'plantnet+trefle',
    },
  });

  return {
    plantName: plantnetResult.plantName,
    confidence: plantnetResult.confidence,
    herbDetails,
    historyId: history.id,
  };
}

