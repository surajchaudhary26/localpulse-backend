import * as historyService from '../services/history.service.js';

export async function getHistory(req, res, next) {
  try {
    const result = await historyService.getHistory(req.user.id);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function deleteHistoryItem(req, res, next) {
  try {
    await historyService.deleteHistoryItem(req.user.id, req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

