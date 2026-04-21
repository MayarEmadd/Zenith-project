import joi from "joi";
import { objectIdValidation } from "../../middleware/validation.middleware.js";

export const addTaskSchema = joi
  .object({
    title: joi.string().min(3).max(100).required().messages({
      "string.min": "Title must be at least 3 characters",
      "string.max": "Title must be less than 100 characters",
      "any.required": "Task title is required",
    }),
    description: joi.string().max(500).allow('').optional().messages({
      "string.max": "Description must be less than 500 characters",
    }),
    status: joi
      .string()
      .valid("toDo", "doing", "done")
      .default("toDo"),
    priority: joi
      .string()
      .valid("Low", "Medium", "High")
      .default("Medium"),
    listId: joi.custom(objectIdValidation).required().messages({
      "any.required": "List ID is required",
    }),
    assignToEmails: joi.array().items(joi.string().email()).optional(),
    deadline: joi.date().min("now").optional(),
  })
  .required();

export const updateTaskSchema = joi.object({
  taskId: joi.custom(objectIdValidation).required(),
  title: joi.string().min(3).max(100).optional(),
  description: joi.string().max(500).allow('').optional(),
  status: joi.string().valid("toDo", "doing", "done").optional(),
  priority: joi.string().valid("Low", "Medium", "High").optional(),
  listId: joi.custom(objectIdValidation).optional(),
  assignToEmails: joi.array().items(joi.string().email()).optional(),
  deadline: joi.date().optional(),
});

export const addCommentSchema = joi.object({
  taskId: joi.custom(objectIdValidation).required(),
  text: joi.string().min(1).required(),
});

export const taskIdSchema = joi.object({
  taskId: joi.custom(objectIdValidation).required(),
});
