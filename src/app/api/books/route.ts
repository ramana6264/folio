import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Book } from "@/models/Book";
import { getSessionFromCookies } from "@/lib/auth";
import { bookStatusSchema, createBookSchema } from "@/lib/validation";
import { getApiErrorMessage, serializeBook } from "@/lib/serializers";
import { SPINE_SWATCHES, type ShelfStats } from "@/lib/types";
import { hashToSwatchIndex } from "@/lib/utils";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: Request) {
  try {
    const session = await getSessionFromCookies();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    await connectDB();
    const userId = new mongoose.Types.ObjectId(session.userId);
    const { searchParams } = new URL(request.url);

    const statusParam = searchParams.get("status");
    const tagParam = searchParams.get("tag")?.trim().toLowerCase();
    const favoriteParam = searchParams.get("favorite");
    const queryParam = searchParams.get("q")?.trim();

    const filter: Record<string, unknown> = { userId };

    if (statusParam && statusParam !== "all") {
      const parsedStatus = bookStatusSchema.safeParse(statusParam);
      if (parsedStatus.success) {
        filter.status = parsedStatus.data;
      }
    }

    if (tagParam && tagParam !== "all") {
      filter.tags = tagParam;
    }

    if (favoriteParam === "true") {
      filter.isFavorite = true;
    }

    if (queryParam) {
      const regex = new RegExp(escapeRegex(queryParam), "i");
      filter.$or = [{ title: regex }, { author: regex }, { tags: regex }];
    }

    const [books, statsAggregation, allTags] = await Promise.all([
      Book.find(filter).sort({ updatedAt: -1, createdAt: -1 }).lean(),
      Book.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            want_to_read: {
              $sum: { $cond: [{ $eq: ["$status", "want_to_read"] }, 1, 0] },
            },
            reading: {
              $sum: { $cond: [{ $eq: ["$status", "reading"] }, 1, 0] },
            },
            completed: {
              $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
            },
            favorites: {
              $sum: { $cond: [{ $eq: ["$isFavorite", true] }, 1, 0] },
            },
          },
        },
      ]),
      Book.distinct("tags", { userId }),
    ]);

    const rawStats = statsAggregation[0];
    const stats: ShelfStats = {
      total: rawStats?.total ?? 0,
      want_to_read: rawStats?.want_to_read ?? 0,
      reading: rawStats?.reading ?? 0,
      completed: rawStats?.completed ?? 0,
      favorites: rawStats?.favorites ?? 0,
    };

    return NextResponse.json({
      books: books.map((b) => serializeBook(b as Parameters<typeof serializeBook>[0])),
      stats,
      tags: (allTags as string[]).filter(Boolean).sort((a, b) => a.localeCompare(b)),
    });
  } catch (err) {
    console.error("GET /api/books error:", err);
    return NextResponse.json(
      { error: getApiErrorMessage(err, "Failed to load your books.") },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSessionFromCookies();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const parsed = createBookSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid book details.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    await connectDB();

    const data = parsed.data;
    const defaultHue =
      SPINE_SWATCHES[hashToSwatchIndex(`${data.title}-${data.author}`)].hue;

    const book = await Book.create({
      userId: new mongoose.Types.ObjectId(session.userId),
      title: data.title,
      author: data.author,
      tags: data.tags,
      status: data.status,
      isFavorite: data.isFavorite,
      notes: data.notes,
      coverHue: data.coverHue ?? defaultHue,
    });

    return NextResponse.json({ book: serializeBook(book) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/books error:", err);
    return NextResponse.json(
      { error: getApiErrorMessage(err, "Failed to add book.") },
      { status: 500 }
    );
  }
}
