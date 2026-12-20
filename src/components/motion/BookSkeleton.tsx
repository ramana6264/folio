"use client";

import { motion } from "framer-motion";

interface BookSkeletonProps {
  count?: number;
  view?: "grid" | "list";
}

/**
 * #5 Skeleton handoff
 * Calm, proportion-matched shimmer placeholders that crossfade cleanly into real book cards.
 */
export function BookSkeleton({ count = 6, view = "grid" }: BookSkeletonProps) {
  const items = Array.from({ length: count });

  if (view === "list") {
    return (
      <motion.div
        key="skeleton-list"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.2 } }}
        className="flex flex-col gap-3"
      >
        {items.map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 rounded-2xl border border-hairline bg-surface p-4"
          >
            <div className="skeleton-shimmer h-14 w-10 shrink-0 rounded-md" />
            <div className="flex flex-1 flex-col gap-2">
              <div className="skeleton-shimmer h-4 w-48 max-w-[60%] rounded-full" />
              <div className="skeleton-shimmer h-3 w-28 rounded-full" />
            </div>
            <div className="skeleton-shimmer hidden h-7 w-24 rounded-full sm:block" />
            <div className="skeleton-shimmer h-8 w-8 rounded-full" />
          </div>
        ))}
      </motion.div>
    );
  }

  return (
    <motion.div
      key="skeleton-grid"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {items.map((_, i) => (
        <div
          key={i}
          className="flex h-full flex-col overflow-hidden rounded-2xl border border-hairline bg-surface p-5"
        >
          <div className="flex items-start gap-4">
            <div className="skeleton-shimmer h-20 w-14 shrink-0 rounded-lg" />
            <div className="flex flex-1 flex-col gap-2.5 pt-1">
              <div className="skeleton-shimmer h-5 w-4/5 rounded-full" />
              <div className="skeleton-shimmer h-3.5 w-1/2 rounded-full" />
            </div>
          </div>
          <div className="mt-5 flex gap-2">
            <div className="skeleton-shimmer h-5 w-14 rounded-full" />
            <div className="skeleton-shimmer h-5 w-16 rounded-full" />
          </div>
          <div className="mt-auto flex items-center justify-between pt-5">
            <div className="skeleton-shimmer h-7 w-28 rounded-full" />
            <div className="skeleton-shimmer h-7 w-7 rounded-full" />
          </div>
        </div>
      ))}
    </motion.div>
  );
}
