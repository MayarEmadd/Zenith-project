import { Router } from "express";
import { isAuthenticated } from "../../middleware/auth.middleware.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { validation } from "../../middleware/validation.middleware.js";
import * as taskController from "./task.controller.js";
import { addTaskSchema, updateTaskSchema, addCommentSchema, taskIdSchema } from "./task.schema.js";

const router = Router();

// add task
router.post(
  "/",
  isAuthenticated,
  validation(addTaskSchema),
  asyncHandler(taskController.addTask)
);

// update task
router.patch(
  "/:taskId",
  isAuthenticated,
  validation(updateTaskSchema),
  asyncHandler(taskController.updateTask)
);

// add comment
router.post(
  "/:taskId/comment",
  isAuthenticated,
  validation(addCommentSchema),
  asyncHandler(taskController.addComment)
);

// delete task
router.delete(
  "/:taskId",
  isAuthenticated,
  validation(taskIdSchema),
  asyncHandler(taskController.deleteTask)
);

// all tasks (with query optional params)
router.get(
  "/",
  isAuthenticated,
  asyncHandler(taskController.getTasks)
);

export default router;
