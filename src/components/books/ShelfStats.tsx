"use client";

import { useEffect, useState } from "react";
import { motion, useSpring } from "framer-motion";
import type { ShelfStats as ShelfStatsType } from "@/lib/types";
import { cn } from "@/lib/utils";

interface AnimatedNumberProps {
  value: number;
}

function AnimatedNumber({ value }: AnimatedNumberProps) {
  const spring = useSpring(value, { stiffness: 180, damping: 24 });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  useEffect(() => {
    return spring.on("change", (latest) => {
      setDisplay(Math.round(latest));
    });
  }, [spring]);

  return <span className="tabular-nums">{display}</span>;
}

interface ShelfStatsProps {
  stats: ShelfStatsType;
  activeFilter: string;
  onSelectFilter: (filter: string) => void;
  loading?: boolean;
}

export function ShelfStats({
  stats,
  activeFilter,
  onSelectFilter,
  loading = false,
}: ShelfStatsProps) {
  const cards = [
    {
      key: "all",
      label: "Total books",
      value: stats.total,
      dotClass: "bg-ink",
    },
    {
      key: "want_to_read",
      label: "Want to read",
      value: stats.want_to_read,
      dotClass: "bg-amber-500",
    },
    {
      key: "reading",
      label: "Currently reading",
      value: stats.reading,
      dotClass: "bg-blue-600 dark:bg-blue-400",
    },
    {
      key: "completed",
      label: "Completed",
      value: stats.completed,
      dotClass: "bg-emerald-600 dark:bg-emerald-400",
    },
  ];

  const completionPct =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <section aria-label="Reading summary" className="mb-8">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {cards.map((card, idx) => {
          const isActive = activeFilter === card.key;
          return (
            <motion.button
              key={card.key}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              onClick={() => onSelectFilter(card.key)}
              className={cn(
                "group flex cursor-pointer flex-col items-start rounded-2xl border px-5 py-4 text-left transition-all",
                isActive
                  ? "border-ink/25 bg-surface card-shadow"
                  : "border-hairline bg-surface/65 hover:border-hairline-strong hover:bg-surface"
              )}
            >
              <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
                <span className={cn("h-1.5 w-1.5 rounded-full", card.dotClass)} />
                <span>{card.label}</span>
              </div>
              <div className="mt-2 font-serif text-3xl font-medium leading-none tracking-tight text-ink sm:text-4xl">
                {loading ? (
                  <span className="skeleton-shimmer inline-block h-8 w-10 rounded-lg" />
                ) : (
                  <AnimatedNumber value={card.value} />
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Gentle completion hairline indicator */}
      {stats.total > 0 && !loading && (
        <div className="mt-4 flex items-center gap-3 px-1">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-surface-muted">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${completionPct}%` }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full bg-emerald-600/80 dark:bg-emerald-400/80"
            />
          </div>
          <span className="shrink-0 text-xs text-ink-muted tabular-nums">
            {completionPct}% completed
          </span>
        </div>
      )}
    </section>
  );
}
