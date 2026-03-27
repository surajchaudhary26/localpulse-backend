import { Router } from 'express';
import * as chatController from '../controllers/chat.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

export const chatRouter = Router();

chatRouter.post('/', authMiddleware, chatController.sendMessage);

