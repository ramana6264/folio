import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { BookStatus } from "@/lib/types";

export interface IBook extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  title: string;
  author: string;
  tags: string[];
  status: BookStatus;
  isFavorite: boolean;
  notes: string;
  coverHue: number;
  createdAt: Date;
  updatedAt: Date;
}

const BookSchema = new Schema<IBook>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    author: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    status: {
      type: String,
      enum: ["want_to_read", "reading", "completed"],
      default: "want_to_read",
      index: true,
    },
    isFavorite: {
      type: Boolean,
      default: false,
      index: true,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
      maxlength: 600,
    },
    coverHue: {
      type: Number,
      default: 348,
      min: 0,
      max: 360,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for fast per-user filtering and sorting
BookSchema.index({ userId: 1, updatedAt: -1 });
BookSchema.index({ userId: 1, status: 1 });

export const Book: Model<IBook> =
  mongoose.models.Book || mongoose.model<IBook>("Book", BookSchema);
