import { Schema, Types, model } from "mongoose";

const taskSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      minlength: 3,
      maxlength: 100,
      trim: true,
    },
    description: {
      type: String,
      maxlength: 500,
      trim: true,
    },
    status: { type: String, enum: ["toDo", "doing", "done"], default: "toDo" },
    priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
    listId: { type: Types.ObjectId, ref: "List", required: true },
    boardId: { type: Types.ObjectId, ref: "Board", required: true },
    userId: { type: Types.ObjectId, ref: "User", required: true },
    assignTo: [{ type: Types.ObjectId, ref: "User" }],
    deadline: { type: Date },
    comments: [
      {
        text: { type: String, required: true },
        userId: { type: Types.ObjectId, ref: "User", required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    activityLog: [
      {
        action: { type: String, required: true },
        userId: { type: Types.ObjectId, ref: "User", required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true },
);

export const Task = model("Task", taskSchema);
