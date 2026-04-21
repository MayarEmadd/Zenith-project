import { Router } from "express";
import { isAuthenticated } from "../../middleware/auth.middleware.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import * as dashboardController from "./dashboard.controller.js";

const router = Router();

router.get(
  "/stats",
  isAuthenticated,
  asyncHandler(dashboardController.getStats)
);

export default router;
