import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Book } from "@/models/Book";
import { getSessionFromCookies } from "@/lib/auth";
import { updateBookSchema } from "@/lib/validation";
import { getApiErrorMessage, serializeBook } from "@/lib/serializers";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const session = await getSessionFromCookies();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid book ID." }, { status: 400 });
    }

    await connectDB();
    const book = await Book.findOne({
      _id: id,
      userId: session.userId,
    }).lean();

    if (!book) {
      return NextResponse.json({ error: "Book not found." }, { status: 404 });
    }

    return NextResponse.json({
      book: serializeBook(book as Parameters<typeof serializeBook>[0]),
    });
  } catch (err) {
    console.error("GET /api/books/[id] error:", err);
    return NextResponse.json(
      { error: getApiErrorMessage(err, "Failed to load book.") },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const session = await getSessionFromCookies();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid book ID." }, { status: 400 });
    }

    const body = await request.json().catch(() => null);
    const parsed = updateBookSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid update payload.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    await connectDB();
    const updated = await Book.findOneAndUpdate(
      { _id: id, userId: session.userId },
      { $set: parsed.data },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return NextResponse.json({ error: "Book not found." }, { status: 404 });
    }

    return NextResponse.json({ book: serializeBook(updated) });
  } catch (err) {
    console.error("PATCH /api/books/[id] error:", err);
    return NextResponse.json(
      { error: getApiErrorMessage(err, "Failed to update book.") },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const session = await getSessionFromCookies();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid book ID." }, { status: 400 });
    }

    await connectDB();
    const deleted = await Book.findOneAndDelete({
      _id: id,
      userId: session.userId,
    });

    if (!deleted) {
      return NextResponse.json({ error: "Book not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error("DELETE /api/books/[id] error:", err);
    return NextResponse.json(
      { error: getApiErrorMessage(err, "Failed to delete book.") },
      { status: 500 }
    );
  }
}
