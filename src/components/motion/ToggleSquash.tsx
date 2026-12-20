"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

interface ToggleSquashSwitchProps {
  checked: boolean;
  onToggle: () => void;
  ariaLabel?: string;
  className?: string;
}

/**
 * #1 Toggle squash
 * Elastic switch whose thumb stretches horizontally mid-travel and squashes on landing.
 */
export function ToggleSquashSwitch({
  checked,
  onToggle,
  ariaLabel = "Toggle dark mode",
  className,
}: ToggleSquashSwitchProps) {
  const prefersReduced = useReducedMotion();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={onToggle}
      className={cn(
        "group relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border border-hairline-strong bg-surface-muted p-0.5 transition-colors hover:border-ink-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-paper",
        className
      )}
    >
      <span className="pointer-events-none absolute inset-0 flex items-center justify-between px-1.5 text-ink-muted">
        <Sun className="h-3.5 w-3.5 opacity-70" />
        <Moon className="h-3.5 w-3.5 opacity-70" />
      </span>

      <motion.span
        layout
        key={checked ? "dark" : "light"}
        initial={false}
        animate={
          prefersReduced
            ? { x: checked ? 24 : 0 }
            : {
                x: checked ? 24 : 0,
                scaleX: [1, 1.38, 0.9, 1],
                scaleY: [1, 0.78, 1.08, 1],
              }
        }
        transition={
          prefersReduced
            ? { duration: 0.15 }
            : {
                x: { type: "spring", stiffness: 520, damping: 30 },
                scaleX: { duration: 0.36, times: [0, 0.35, 0.75, 1] },
                scaleY: { duration: 0.36, times: [0, 0.35, 0.75, 1] },
              }
        }
        whileTap={prefersReduced ? undefined : { scaleX: 1.28, scaleY: 0.86 }}
        className="relative z-10 flex h-6.5 w-6.5 items-center justify-center rounded-full bg-surface text-ink shadow-sm ring-1 ring-ink/10"
      >
        {checked ? (
          <Moon className="h-3.5 w-3.5 text-amber-300" />
        ) : (
          <Sun className="h-3.5 w-3.5 text-amber-600" />
        )}
      </motion.span>
    </button>
  );
}

interface SegmentedSquashOption<T extends string> {
  value: T;
  label: string;
  icon: React.ReactNode;
}

interface ToggleSquashSegmentedProps<T extends string> {
  options: SegmentedSquashOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  className?: string;
}

/**
 * Compact icon view toggle (e.g. Grid / List) with squash-on-change indicator.
 */
export function ToggleSquashSegmented<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  className,
}: ToggleSquashSegmentedProps<T>) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      className={cn(
        "relative inline-flex items-center rounded-full border border-hairline bg-surface-muted/80 p-0.5",
        className
      )}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-label={opt.label}
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              "relative z-10 flex h-7 w-8 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30",
              active ? "text-ink" : "text-ink-muted hover:text-ink-secondary"
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                animate={
                  prefersReduced
                    ? undefined
                    : {
                        scaleX: [1.18, 0.94, 1],
                        scaleY: [0.86, 1.06, 1],
                      }
                }
                transition={{
                  layout: { type: "spring", stiffness: 520, damping: 32 },
                  scaleX: { duration: 0.28 },
                  scaleY: { duration: 0.28 },
                }}
                className="absolute inset-0 -z-10 rounded-full bg-surface shadow-sm ring-1 ring-hairline"
              />
            )}
            {opt.icon}
          </button>
        );
      })}
    </div>
  );
}
