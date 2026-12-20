"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, AlertCircle, Info } from "lucide-react";

type ToastVariant = "success" | "error" | "info";

interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
}

type Listener = (toast: ToastItem) => void;
const listeners = new Set<Listener>();

export function toast(message: string, variant: ToastVariant = "success") {
  const item: ToastItem = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    message,
    variant,
  };
  listeners.forEach((fn) => fn(item));
}

export function ToastViewport() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    const onToast: Listener = (item) => {
      setItems((prev) => [...prev.slice(-2), item]);
      setTimeout(() => {
        setItems((prev) => prev.filter((t) => t.id !== item.id));
      }, 3200);
    };
    listeners.add(onToast);
    return () => {
      listeners.delete(onToast);
    };
  }, []);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 left-1/2 z-[100] flex -translate-x-1/2 flex-col items-center gap-2 px-4"
    >
      <AnimatePresence mode="popLayout">
        {items.map((item) => {
          const Icon =
            item.variant === "error"
              ? AlertCircle
              : item.variant === "info"
                ? Info
                : Check;
          return (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 460, damping: 32 }}
              className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-hairline-strong bg-surface/95 px-4 py-2 text-sm font-medium text-ink shadow-lg backdrop-blur-md"
            >
              <span
                className={
                  item.variant === "error"
                    ? "flex h-5 w-5 items-center justify-center rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400"
                    : item.variant === "info"
                      ? "flex h-5 w-5 items-center justify-center rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300"
                      : "flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                }
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={2.4} />
              </span>
              <span>{item.message}</span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
