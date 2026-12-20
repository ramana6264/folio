"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import { cn } from "@/lib/utils";

interface VelocityTiltProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  disabled?: boolean;
}

/**
 * #9 Velocity tilt
 * Gives book cards a subtle, tactile 3D tilt driven by pointer position and movement velocity.
 */
export function VelocityTilt({
  children,
  className,
  maxTilt = 6.5,
  disabled = false,
}: VelocityTiltProps) {
  const ref = useRef<HTMLDivElement>(null);
  const lastPosRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const prefersReduced = useReducedMotion();

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 260, damping: 24, mass: 0.55 });
  const rotateY = useSpring(rawRotateY, { stiffness: 260, damping: 24, mass: 0.55 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled || prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;

    const now = performance.now();
    let velBoostX = 0;
    let velBoostY = 0;
    if (lastPosRef.current) {
      const dt = Math.max(8, now - lastPosRef.current.t);
      const vx = (e.clientX - lastPosRef.current.x) / dt;
      const vy = (e.clientY - lastPosRef.current.y) / dt;
      velBoostX = Math.max(-2.5, Math.min(2.5, vx * 1.6));
      velBoostY = Math.max(-2.5, Math.min(2.5, vy * 1.6));
    }
    lastPosRef.current = { x: e.clientX, y: e.clientY, t: now };

    rawRotateY.set(px * maxTilt * 2 + velBoostX);
    rawRotateX.set(-py * maxTilt * 2 - velBoostY);
  };

  const handleMouseLeave = () => {
    lastPosRef.current = null;
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  return (
    <div style={{ perspective: 1000 }} className="h-full">
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          prefersReduced || disabled
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }
        }
        className={cn("h-full will-change-transform", className)}
      >
        {children}
      </motion.div>
    </div>
  );
}
