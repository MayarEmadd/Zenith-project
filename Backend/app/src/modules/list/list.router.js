import { Router } from "express";
import { isAuthenticated } from "../../middleware/auth.middleware.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { validation } from "../../middleware/validation.middleware.js";
import * as listController from "./list.controller.js";
import { createListSchema, updateListSchema, listIdSchema } from "./list.schema.js";

// to get boards lists: GET /board/:boardId/lists -> wait, we can just pass boardId in params for GET /list/board/:boardId
const router = Router();

router.post(
  "/",
  isAuthenticated,
  validation(createListSchema),
  asyncHandler(listController.createList)
);

// get lists of a specific board
router.get(
  "/board/:boardId",
  isAuthenticated,
  asyncHandler(listController.getLists)
);

router.patch(
  "/:listId",
  isAuthenticated,
  validation(updateListSchema),
  asyncHandler(listController.updateList)
);

router.delete(
  "/:listId",
  isAuthenticated,
  validation(listIdSchema),
  asyncHandler(listController.deleteList)
);

export default router;
