import type { BookDTO } from "./types";
import type { IBook } from "@/models/Book";

export function serializeBook(book: IBook | (Record<string, unknown> & { _id: { toString(): string } })): BookDTO {
  const b = book as IBook;
  return {
    id: b._id.toString(),
    title: b.title,
    author: b.author,
    tags: Array.isArray(b.tags) ? b.tags : [],
    status: b.status,
    isFavorite: Boolean(b.isFavorite),
    notes: typeof b.notes === "string" ? b.notes : "",
    coverHue: typeof b.coverHue === "number" ? b.coverHue : 348,
    createdAt:
      b.createdAt instanceof Date
        ? b.createdAt.toISOString()
        : String(b.createdAt ?? new Date().toISOString()),
    updatedAt:
      b.updatedAt instanceof Date
        ? b.updatedAt.toISOString()
        : String(b.updatedAt ?? new Date().toISOString()),
  };
}

export function getApiErrorMessage(err: unknown, fallback = "Something went wrong."): string {
  if (err instanceof Error) {
    if (err.message.includes("MONGODB_URI") || err.message.includes("JWT_SECRET")) {
      return err.message;
    }
    if (err.name === "MongooseServerSelectionError" || err.message.includes("ECONNREFUSED")) {
      return "Unable to reach MongoDB. Ensure MongoDB is running and MONGODB_URI is configured correctly.";
    }
  }
  return fallback;
}
