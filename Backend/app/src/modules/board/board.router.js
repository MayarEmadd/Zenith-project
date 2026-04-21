import { Router } from "express";
import { isAuthenticated } from "../../middleware/auth.middleware.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { validation } from "../../middleware/validation.middleware.js";
import * as boardController from "./board.controller.js";
import { createBoardSchema, updateBoardSchema, boardIdSchema } from "./board.schema.js";

const router = Router();

router.post(
  "/",
  isAuthenticated,
  validation(createBoardSchema),
  asyncHandler(boardController.createBoard)
);

router.get(
  "/",
  isAuthenticated,
  asyncHandler(boardController.getBoards)
);

router.get(
  "/:boardId",
  isAuthenticated,
  validation(boardIdSchema),
  asyncHandler(boardController.getBoard)
);

router.patch(
  "/:boardId",
  isAuthenticated,
  validation(updateBoardSchema),
  asyncHandler(boardController.updateBoard)
);

router.delete(
  "/:boardId",
  isAuthenticated,
  validation(boardIdSchema),
  asyncHandler(boardController.deleteBoard)
);

// Member Management
router.post(
  "/:boardId/member",
  isAuthenticated,
  asyncHandler(boardController.addMember)
);

router.delete(
  "/:boardId/member/:memberUserId",
  isAuthenticated,
  asyncHandler(boardController.removeMember)
);

export default router;
