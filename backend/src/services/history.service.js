import { History } from '../models/History.js';
import { ApiError } from '../utils/ApiError.js';

export async function getHistory(userId) {
  const items = await History.find({ user: userId })
    .sort({ createdAt: -1 })
    .lean();
  return items;
}

export async function deleteHistoryItem(userId, historyId) {
  const item = await History.findOneAndDelete({ _id: historyId, user: userId });
  if (!item) {
    throw new ApiError(404, 'History item not found');
  }
}

