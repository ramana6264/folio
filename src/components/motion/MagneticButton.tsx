"use client";

import { useRef, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  strength?: number;
  ariaLabel?: string;
}

/**
 * #3 Magnetic button
 * Gently pulls toward the cursor on hover with a damped spring and snaps back cleanly on leave.
 */
export function MagneticButton({
  children,
  className,
  onClick,
  type = "button",
  disabled = false,
  strength = 0.24,
  ariaLabel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const prefersReduced = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 280, damping: 20, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 280, damping: 20, mass: 0.4 });

  const innerX = useSpring(useMotionValue(0), { stiffness: 320, damping: 22 });
  const innerY = useSpring(useMotionValue(0), { stiffness: 320, damping: 22 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const offsetX = e.clientX - (rect.left + rect.width / 2);
    const offsetY = e.clientY - (rect.top + rect.height / 2);
    rawX.set(offsetX * strength);
    rawY.set(offsetY * strength);
    innerX.set(offsetX * (strength * 0.45));
    innerY.set(offsetY * (strength * 0.45));
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
    innerX.set(0);
    innerY.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={prefersReduced ? undefined : { x, y }}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      className={cn(
        "relative inline-flex cursor-pointer items-center justify-center overflow-hidden rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:cursor-not-allowed disabled:opacity-60",
        className
      )}
    >
      <motion.span
        style={prefersReduced ? undefined : { x: innerX, y: innerY }}
        className="inline-flex items-center gap-2"
      >
        {children}
      </motion.span>
    </motion.button>
  );
}
