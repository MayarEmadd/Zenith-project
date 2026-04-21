import { Schema, Types, model } from "mongoose";

const notificationSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    type: { type: String, enum: ["task_assigned", "task_updated", "board_invite", "comment_added"], default: "task_updated" },
    relatedId: { type: Types.ObjectId }, // Can be taskId or boardId depending on type
  },
  { timestamps: true }
);

export const Notification = model("Notification", notificationSchema);
