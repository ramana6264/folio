"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ButtonProgressState = "idle" | "loading" | "success";

interface ButtonToProgressProps {
  state: ButtonProgressState;
  idleLabel: string;
  loadingLabel?: string;
  successLabel?: string;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}

/**
 * #6 Button to progress
 * Smoothly morphs from a label button into an inline loading indicator, then a crisp checkmark confirmation.
 */
export function ButtonToProgress({
  state,
  idleLabel,
  loadingLabel = "Saving…",
  successLabel = "Saved",
  type = "submit",
  onClick,
  disabled = false,
  className,
}: ButtonToProgressProps) {
  const isBusy = state === "loading" || state === "success";

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || isBusy}
      layout
      whileTap={disabled || isBusy ? undefined : { scale: 0.975 }}
      transition={{ layout: { type: "spring", stiffness: 420, damping: 32 } }}
      className={cn(
        "relative inline-flex h-11 min-w-[148px] cursor-pointer items-center justify-center overflow-hidden rounded-full px-6 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed",
        state === "success"
          ? "bg-emerald-600 text-white dark:bg-emerald-500 dark:text-stone-950"
          : "bg-accent text-accent-ink hover:opacity-92",
        disabled && state === "idle" && "opacity-55",
        className
      )}
    >
      {/* Subtle bottom progress track during loading */}
      {state === "loading" && (
        <motion.span
          aria-hidden="true"
          initial={{ x: "-100%" }}
          animate={{ x: "100%" }}
          transition={{ duration: 1.05, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-accent-ink/45"
        />
      )}

      <AnimatePresence mode="wait" initial={false}>
        {state === "idle" && (
          <motion.span
            key="idle"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
            className="inline-flex items-center gap-2 whitespace-nowrap"
          >
            {idleLabel}
          </motion.span>
        )}

        {state === "loading" && (
          <motion.span
            key="loading"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
            className="inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>{loadingLabel}</span>
          </motion.span>
        )}

        {state === "success" && (
          <motion.span
            key="success"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ type: "spring", stiffness: 520, damping: 24 }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Check className="h-4 w-4" strokeWidth={2.75} />
            <span>{successLabel}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
