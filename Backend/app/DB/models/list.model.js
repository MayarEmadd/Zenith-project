import { Schema, Types, model } from "mongoose";

const listSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      minlength: 3,
      maxlength: 50,
      trim: true,
    },
    boardId: {
      type: Types.ObjectId,
      ref: "Board",
      required: true,
    },
  },
  { timestamps: true }
);

export const List = model("List", listSchema);
