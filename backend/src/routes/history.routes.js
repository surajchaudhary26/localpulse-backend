import { Router } from 'express';
import * as historyController from '../controllers/history.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

export const historyRouter = Router();

historyRouter.get('/', authMiddleware, historyController.getHistory);
historyRouter.delete('/:id', authMiddleware, historyController.deleteHistoryItem);

