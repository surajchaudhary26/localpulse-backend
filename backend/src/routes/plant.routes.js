import { Router } from 'express';
import * as plantController from '../controllers/plant.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { uploadSingleImage } from '../middleware/multer.middleware.js';
import { uploadRateLimiter } from "../middleware/uploadRateLimit.middleware.js";


export const plantRouter = Router();

plantRouter.post(
  "/identify",
  authMiddleware,
  uploadRateLimiter,
  (req, res, next) => {
    uploadSingleImage(req, res, (err) => {
      if (err) {
        return res.status(400).json({
          success: false,
          message: err.message || "Image upload failed",
        });
      }
      next();
    });
  },
  plantController.identifyPlant,
);
