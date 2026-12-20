"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Trash2, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface HoldToConfirmProps {
  onConfirm: () => void | Promise<void>;
  label?: string;
  holdingLabel?: string;
  doneLabel?: string;
  holdDurationMs?: number;
  className?: string;
  compact?: boolean;
}

/**
 * #2 Hold to confirm
 * Destructive action requiring a deliberate press-and-hold, visualized with a smooth filling bar.
 */
export function HoldToConfirm({
  onConfirm,
  label = "Hold to delete",
  holdingLabel = "Keep holding…",
  doneLabel = "Deleted",
  holdDurationMs = 1100,
  className,
  compact = false,
}: HoldToConfirmProps) {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const triggeredRef = useRef(false);

  const stop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    startRef.current = null;
    setHolding(false);
    if (!triggeredRef.current) {
      setProgress(0);
    }
  }, []);

  const tick = useCallback(
    (now: number) => {
      if (startRef.current === null) return;
      const elapsed = now - startRef.current;
      const ratio = Math.min(1, elapsed / holdDurationMs);
      setProgress(ratio);

      if (ratio >= 1 && !triggeredRef.current) {
        triggeredRef.current = true;
        setHolding(false);
        setConfirmed(true);
        Promise.resolve(onConfirm()).finally(() => {
          setTimeout(() => {
            triggeredRef.current = false;
            setConfirmed(false);
            setProgress(0);
          }, 500);
        });
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    },
    [holdDurationMs, onConfirm]
  );

  const startHold = useCallback(() => {
    if (confirmed || triggeredRef.current) return;
    setHolding(true);
    startRef.current = performance.now();
    rafRef.current = requestAnimationFrame(tick);
  }, [confirmed, tick]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <motion.button
      type="button"
      onPointerDown={(e) => {
        e.stopPropagation();
        startHold();
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") {
          stop();
        }
      }}
      animate={
        holding
          ? { scale: 0.975 }
          : confirmed
            ? { scale: [1, 1.03, 1] }
            : { scale: 1 }
      }
      transition={
        confirmed
          ? { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
          : { type: "spring", stiffness: 500, damping: 28 }
      }
      className={cn(
        "relative flex w-full select-none items-center justify-center gap-2 overflow-hidden border border-rose-200/80 bg-rose-50/60 font-medium text-rose-700 transition-colors hover:border-rose-300 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300 dark:hover:border-rose-800 cursor-pointer touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40",
        compact ? "rounded-lg px-2.5 py-1.5 text-xs" : "rounded-xl px-4 py-2.5 text-sm",
        className
      )}
    >
      {/* Filling progress sweep */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 bg-rose-600/90 transition-[width] duration-75 ease-linear dark:bg-rose-500/85"
        style={{ width: `${progress * 100}%` }}
      />

      {/* Text & icon */}
      <span
        className={cn(
          "relative z-10 inline-flex items-center gap-1.5 transition-colors duration-150",
          progress > 0.45 && "text-white"
        )}
      >
        {confirmed ? (
          <Check className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} strokeWidth={2.5} />
        ) : (
          <Trash2 className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
        )}
        <span>
          {confirmed ? doneLabel : holding ? holdingLabel : label}
        </span>
      </span>
    </motion.button>
  );
}
