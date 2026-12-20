"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

type MenuOrigin = "top-right" | "top-left" | "bottom-right" | "bottom-left";

interface OriginAwareMenuProps {
  open: boolean;
  onClose: () => void;
  trigger: ReactNode;
  children: ReactNode;
  origin?: MenuOrigin;
  menuClassName?: string;
  wrapperClassName?: string;
}

const ORIGIN_CLASSES: Record<MenuOrigin, string> = {
  "top-right": "right-0 top-full mt-2 origin-top-right",
  "top-left": "left-0 top-full mt-2 origin-top-left",
  "bottom-right": "right-0 bottom-full mb-2 origin-bottom-right",
  "bottom-left": "left-0 bottom-full mb-2 origin-bottom-left",
};

const ORIGIN_OFFSET: Record<MenuOrigin, { x: number; y: number }> = {
  "top-right": { x: 4, y: -6 },
  "top-left": { x: -4, y: -6 },
  "bottom-right": { x: 4, y: 6 },
  "bottom-left": { x: -4, y: 6 },
};

/**
 * #7 Origin aware menu
 * Scales and unfurls precisely from the corner anchored to its trigger button.
 */
export function OriginAwareMenu({
  open,
  onClose,
  trigger,
  children,
  origin = "top-right",
  menuClassName,
  wrapperClassName,
}: OriginAwareMenuProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open, onClose]);

  const offset = ORIGIN_OFFSET[origin];

  return (
    <div ref={containerRef} className={cn("relative inline-flex", wrapperClassName)}>
      {trigger}
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.86, x: offset.x, y: offset.y }
            }
            animate={
              prefersReduced
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, x: 0, y: 0 }
            }
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.9, x: offset.x * 0.5, y: offset.y * 0.5 }
            }
            transition={{
              type: "spring",
              stiffness: 520,
              damping: 32,
              mass: 0.6,
            }}
            onClick={(e) => e.stopPropagation()}
            className={cn(
              "absolute z-40 min-w-[200px] rounded-2xl border border-hairline bg-surface p-1.5 menu-shadow",
              ORIGIN_CLASSES[origin],
              menuClassName
            )}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
