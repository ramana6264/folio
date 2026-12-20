"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

interface LiquidHeartProps {
  active: boolean;
  onToggle: () => void;
  ariaLabel?: string;
  className?: string;
}

const BURST_ANGLES = [0, 60, 120, 180, 240, 300];

/**
 * #10 Liquid heart
 * Fluid favorite button with a spring pop, liquid fill wave, and delicate droplet burst.
 */
export function LiquidHeart({
  active,
  onToggle,
  ariaLabel = "Toggle favorite",
  className,
}: LiquidHeartProps) {
  const [burstKey, setBurstKey] = useState(0);
  const prefersReduced = useReducedMotion();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!active) {
      setBurstKey((k) => k + 1);
    }
    onToggle();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel}
      aria-pressed={active}
      className={cn(
        "relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40",
        className
      )}
    >
      {/* Liquid ripple ring + ink droplets on activate */}
      <AnimatePresence>
        {active && burstKey > 0 && !prefersReduced && (
          <motion.span
            key={`burst-${burstKey}`}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65 }}
          >
            {/* Expanding liquid ring */}
            <motion.span
              initial={{ scale: 0.4, opacity: 0.7 }}
              animate={{ scale: 1.9, opacity: 0 }}
              transition={{ duration: 0.48, ease: "easeOut" }}
              className="absolute h-6 w-6 rounded-full border-2 border-rose-500/60"
            />
            {/* Droplets */}
            {BURST_ANGLES.map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const dx = Math.cos(rad) * 16;
              const dy = Math.sin(rad) * 16;
              return (
                <motion.span
                  key={deg}
                  initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                  animate={{ x: dx, y: dy, scale: 0, opacity: 0 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute h-1.5 w-1.5 rounded-full bg-rose-500"
                />
              );
            })}
          </motion.span>
        )}
      </AnimatePresence>

      {/* Heart icon with elastic pop + liquid fill */}
      <motion.span
        animate={
          prefersReduced
            ? undefined
            : active
              ? { scale: [0.75, 1.32, 0.92, 1.04, 1], rotate: [0, -8, 6, 0] }
              : { scale: [0.9, 1] }
        }
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        whileTap={{ scale: 0.8 }}
        className="relative flex items-center justify-center"
      >
        <Heart
          className={cn(
            "h-4.5 w-4.5 transition-colors duration-200",
            active
              ? "text-rose-heart"
              : "text-ink-muted hover:text-rose-heart/80"
          )}
          fill={active ? "currentColor" : "none"}
          strokeWidth={active ? 1.8 : 1.75}
        />
      </motion.span>
    </button>
  );
}
