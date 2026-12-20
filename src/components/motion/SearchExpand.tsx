"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchExpandProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

/**
 * #8 Search expand
 * Quiet magnifying glass trigger that smoothly expands into a live search field (supports Ctrl/Cmd+K & Escape).
 */
export function SearchExpand({
  value,
  onChange,
  placeholder = "Search title, author, tag…",
  className,
}: SearchExpandProps) {
  const [expanded, setExpanded] = useState(Boolean(value));
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setExpanded(true);
        requestAnimationFrame(() => inputRef.current?.focus());
      } else if (e.key === "Escape" && expanded && !value) {
        setExpanded(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expanded, value]);

  const handleExpand = () => {
    setExpanded(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleClearOrClose = () => {
    if (value) {
      onChange("");
      inputRef.current?.focus();
    } else {
      setExpanded(false);
    }
  };

  return (
    <motion.div
      layout
      initial={false}
      animate={{ width: expanded ? 248 : 36 }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className={cn(
        "relative flex h-9 items-center overflow-hidden rounded-full border transition-colors",
        expanded
          ? "border-hairline-strong bg-surface shadow-xs"
          : "border-hairline bg-surface/80 hover:border-hairline-strong hover:bg-surface",
        className
      )}
    >
      <button
        type="button"
        onClick={handleExpand}
        aria-label="Search books"
        className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center text-ink-secondary transition-colors hover:text-ink focus-visible:outline-none"
      >
        <Search className="h-4 w-4" />
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="flex min-w-0 flex-1 items-center pr-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onBlur={() => {
                if (!value) setExpanded(false);
              }}
              placeholder={placeholder}
              aria-label="Search books"
              className="w-full min-w-0 bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
            />
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleClearOrClose}
              aria-label={value ? "Clear search" : "Close search"}
              className="ml-1 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
            >
              <X className="h-3 w-3" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
