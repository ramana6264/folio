"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface PillOption<T extends string> {
  value: T;
  label: string;
  count?: number;
  dotClass?: string;
}

interface TapPillGlideProps<T extends string> {
  options: PillOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  className?: string;
  size?: "sm" | "md";
  fullWidth?: boolean;
}

/**
 * #4 Tap pill glide
 * Shared-element pill indicator that glides seamlessly between selected tabs.
 */
export function TapPillGlide<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  className,
  size = "md",
  fullWidth = false,
}: TapPillGlideProps<T>) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      role="tablist"
      className={cn(
        "relative inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full border border-hairline bg-surface-muted/75 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        fullWidth && "w-full",
        className
      )}
    >
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative z-10 inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30",
              fullWidth && "flex-1",
              size === "sm" ? "px-3 py-1.5 text-xs" : "px-3.5 py-1.5 text-sm",
              isActive
                ? "text-ink"
                : "text-ink-muted hover:text-ink-secondary"
            )}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={
                  prefersReduced
                    ? { duration: 0.1 }
                    : { type: "spring", stiffness: 460, damping: 34, mass: 0.7 }
                }
                className="absolute inset-0 -z-10 rounded-full bg-surface shadow-sm ring-1 ring-hairline"
              />
            )}
            {option.dotClass && (
              <span className={cn("h-1.5 w-1.5 rounded-full", option.dotClass)} />
            )}
            <span>{option.label}</span>
            {typeof option.count === "number" && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] leading-none tabular-nums transition-colors",
                  isActive
                    ? "bg-surface-muted text-ink-secondary"
                    : "bg-transparent text-ink-muted/80"
                )}
              >
                {option.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
