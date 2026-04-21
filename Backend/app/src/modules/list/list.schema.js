import joi from "joi";
import { objectIdValidation } from "../../middleware/validation.middleware.js";

export const createListSchema = joi.object({
  title: joi.string().min(3).max(50).required().messages({
    "string.min": "Title must be at least 3 characters",
    "any.required": "Title is required",
  }),
  boardId: joi.custom(objectIdValidation).required().messages({
    "any.required": "Board ID is required"
  }),
}).required();

export const updateListSchema = joi.object({
  listId: joi.custom(objectIdValidation).required(),
  title: joi.string().min(3).max(50).required(),
}).required();

export const listIdSchema = joi.object({
  listId: joi.custom(objectIdValidation).required(),
}).required();
