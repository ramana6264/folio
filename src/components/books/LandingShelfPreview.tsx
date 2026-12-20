"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { BOOK_STATUS_META, SPINE_SWATCHES, type BookStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { VelocityTilt } from "@/components/motion/VelocityTilt";
import { LiquidHeart } from "@/components/motion/LiquidHeart";
import { TapPillGlide } from "@/components/motion/TapPillGlide";

interface PreviewBook {
  id: string;
  title: string;
  author: string;
  status: BookStatus;
  tag: string;
  hue: number;
  favorite: boolean;
  initials: string;
}

const INITIAL_PREVIEW: PreviewBook[] = [
  {
    id: "p1",
    title: "Invisible Cities",
    author: "Italo Calvino",
    status: "completed",
    tag: "fiction",
    hue: SPINE_SWATCHES[3].hue,
    favorite: true,
    initials: "IC",
  },
  {
    id: "p2",
    title: "The Design of Everyday Things",
    author: "Don Norman",
    status: "reading",
    tag: "design",
    hue: SPINE_SWATCHES[1].hue,
    favorite: false,
    initials: "DN",
  },
  {
    id: "p3",
    title: "Klara and the Sun",
    author: "Kazuo Ishiguro",
    status: "want_to_read",
    tag: "sci-fi",
    hue: SPINE_SWATCHES[0].hue,
    favorite: false,
    initials: "KI",
  },
];

export function LandingShelfPreview() {
  const [books, setBooks] = useState(INITIAL_PREVIEW);
  const [filter, setFilter] = useState<"all" | BookStatus>("all");

  const visible =
    filter === "all" ? books : books.filter((b) => b.status === filter);

  const toggleFav = (id: string) => {
    setBooks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, favorite: !b.favorite } : b))
    );
  };

  return (
    <div className="relative mx-auto w-full max-w-2xl">
      {/* Subtle warm ambient halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-b from-amber-200/25 via-transparent to-transparent blur-2xl dark:from-amber-500/10"
      />

      <div className="overflow-hidden rounded-3xl border border-hairline bg-surface/90 p-5 card-shadow backdrop-blur-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
          <div>
            <p className="font-serif text-lg font-medium text-ink">
              A quiet preview
            </p>
            <p className="text-xs text-ink-muted">
              Try the tabs, tilt a card, or tap a heart
            </p>
          </div>
          <TapPillGlide
            layoutId="landing-preview-filter"
            size="sm"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "All" },
              { value: "reading", label: "Reading" },
              { value: "completed", label: "Done" },
            ]}
          />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          {visible.map((book, idx) => {
            const swatch =
              SPINE_SWATCHES.find((s) => s.hue === book.hue) ??
              SPINE_SWATCHES[0];
            const meta = BOOK_STATUS_META[book.status];
            return (
              <motion.div
                key={book.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
              >
                <VelocityTilt maxTilt={8}>
                  <div className="flex h-full flex-col rounded-2xl border border-hairline bg-paper p-3.5 transition-colors hover:border-hairline-strong">
                    <div className="flex items-start justify-between gap-2">
                      <div
                        style={{ background: swatch.bg }}
                        className="relative flex h-16 w-11 items-end overflow-hidden rounded-md p-1.5 shadow-sm ring-1 ring-black/10"
                      >
                        <span className="absolute inset-y-0 left-1 w-[1.5px] bg-white/20" />
                        <span
                          style={{ color: swatch.accent }}
                          className="ml-1 font-serif text-[10px] font-semibold tracking-wider opacity-90"
                        >
                          {book.initials}
                        </span>
                      </div>
                      <LiquidHeart
                        active={book.favorite}
                        onToggle={() => toggleFav(book.id)}
                        className="-mr-1 -mt-1"
                      />
                    </div>
                    <h4 className="mt-3 line-clamp-2 font-serif text-base font-medium leading-snug text-ink">
                      {book.title}
                    </h4>
                    <p className="mt-0.5 text-xs text-ink-secondary">
                      {book.author}
                    </p>
                    <div className="mt-auto pt-3">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium",
                          meta.badgeClass
                        )}
                      >
                        <span
                          className={cn("h-1.5 w-1.5 rounded-full", meta.dotClass)}
                        />
                        {meta.shortLabel}
                      </span>
                    </div>
                  </div>
                </VelocityTilt>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
