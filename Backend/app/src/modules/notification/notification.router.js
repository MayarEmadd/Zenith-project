import { Router } from "express";
import { isAuthenticated } from "../../middleware/auth.middleware.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import * as notificationController from "./notification.controller.js";

const router = Router();

router.get("/", isAuthenticated, asyncHandler(notificationController.getMyNotifications));
router.patch("/mark-all-read", isAuthenticated, asyncHandler(notificationController.markAllAsRead));
router.patch("/:id/read", isAuthenticated, asyncHandler(notificationController.markAsRead));

export default router;
