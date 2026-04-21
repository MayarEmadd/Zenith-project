import joi from "joi";
import { objectIdValidation } from "../../middleware/validation.middleware.js";

export const createBoardSchema = joi.object({
  title: joi.string().min(3).max(100).required().messages({
    "string.min": "Title must be at least 3 characters",
    "string.max": "Title must be less than 100 characters",
    "any.required": "Title is required",
  }),
  description: joi.string().max(500).optional().messages({
    "string.max": "Description must be less than 500 characters",
  }),
}).required();

export const updateBoardSchema = joi.object({
  boardId: joi.custom(objectIdValidation).required().messages({
    "any.required": "Board ID is required",
  }),
  title: joi.string().min(3).max(100).optional(),
  description: joi.string().max(500).optional(),
}).required();

export const boardIdSchema = joi.object({
  boardId: joi.custom(objectIdValidation).required().messages({
    "any.required": "Board ID is required",
  })
}).required();
