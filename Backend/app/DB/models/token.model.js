import { Schema, Types, model } from "mongoose";

const tokenSchema = new Schema(
  {
    token: { type: String, required: true },
    userId: { type: Types.ObjectId, ref: "User" },
    type: { type: String, enum: ["access", "refresh"], default: "access" },
    isValid: { type: Boolean, default: true },
    agent: { type: String },
    expiredAt: { type: String },
  },
  { timestamps: true }
);

export const Token = model("Token", tokenSchema);
