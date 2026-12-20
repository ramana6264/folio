"use client";

import { useEffect, useState, type FormEvent, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Plus } from "lucide-react";
import {
  BOOK_STATUS_META,
  SPINE_SWATCHES,
  STATUS_ORDER,
  type BookDTO,
  type BookStatus,
} from "@/lib/types";
import { cn, hashToSwatchIndex } from "@/lib/utils";
import { TapPillGlide } from "@/components/motion/TapPillGlide";
import {
  ButtonToProgress,
  type ButtonProgressState,
} from "@/components/motion/ButtonToProgress";
import { HoldToConfirm } from "@/components/motion/HoldToConfirm";

interface BookFormPayload {
  title: string;
  author: string;
  status: BookStatus;
  tags: string[];
  notes: string;
  coverHue: number;
}

interface BookDrawerProps {
  open: boolean;
  editingBook: BookDTO | null;
  suggestedTags: string[];
  onClose: () => void;
  onSubmit: (payload: BookFormPayload, editingId?: string) => Promise<void>;
  onDelete?: (book: BookDTO) => Promise<void>;
}

export function BookDrawer({
  open,
  editingBook,
  suggestedTags,
  onClose,
  onSubmit,
  onDelete,
}: BookDrawerProps) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [status, setStatus] = useState<BookStatus>("want_to_read");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [notes, setNotes] = useState("");
  const [coverHue, setCoverHue] = useState<number>(SPINE_SWATCHES[0].hue);
  const [error, setError] = useState<string | null>(null);
  const [submitState, setSubmitState] = useState<ButtonProgressState>("idle");

  useEffect(() => {
    if (!open) return;
    if (editingBook) {
      setTitle(editingBook.title);
      setAuthor(editingBook.author);
      setStatus(editingBook.status);
      setTags(editingBook.tags);
      setNotes(editingBook.notes ?? "");
      setCoverHue(editingBook.coverHue);
    } else {
      setTitle("");
      setAuthor("");
      setStatus("want_to_read");
      setTags([]);
      setNotes("");
      setCoverHue(
        SPINE_SWATCHES[Math.floor(Math.random() * SPINE_SWATCHES.length)].hue
      );
    }
    setTagInput("");
    setError(null);
    setSubmitState("idle");
  }, [open, editingBook]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const addTag = (raw: string) => {
    const cleaned = raw.trim().toLowerCase().replace(/^#+/, "");
    if (!cleaned) return;
    if (cleaned.length > 28) {
      setError("Keep tags to 28 characters or fewer.");
      return;
    }
    if (tags.includes(cleaned)) {
      setTagInput("");
      return;
    }
    if (tags.length >= 8) {
      setError("You can add up to 8 tags per book.");
      return;
    }
    setError(null);
    setTags((prev) => [...prev, cleaned]);
    setTagInput("");
  };

  const handleTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(tagInput);
    } else if (e.key === "Backspace" && !tagInput && tags.length > 0) {
      setTags((prev) => prev.slice(0, -1));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Every book deserves a title.");
      return;
    }
    if (!author.trim()) {
      setError("Please include the author's name.");
      return;
    }

    // Also include any pending typed tag
    const pendingTag = tagInput.trim().toLowerCase().replace(/^#+/, "");
    const finalTags =
      pendingTag && !tags.includes(pendingTag) && tags.length < 8
        ? [...tags, pendingTag]
        : tags;

    setError(null);
    setSubmitState("loading");

    try {
      await onSubmit(
        {
          title: title.trim(),
          author: author.trim(),
          status,
          tags: finalTags,
          notes: notes.trim(),
          coverHue:
            coverHue ||
            SPINE_SWATCHES[hashToSwatchIndex(`${title}-${author}`)].hue,
        },
        editingBook?.id
      );
      setSubmitState("success");
      setTimeout(() => {
        onClose();
      }, 520);
    } catch (err) {
      setSubmitState("idle");
      setError(
        err instanceof Error ? err.message : "Could not save this book."
      );
    }
  };

  const availableSuggestions = suggestedTags
    .filter((t) => !tags.includes(t))
    .slice(0, 6);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={editingBook ? "Edit book" : "Add a book"}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            onClick={onClose}
            className="absolute inset-0 bg-stone-950/35 backdrop-blur-[2px]"
          />

          {/* Slide-over drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 36, mass: 0.9 }}
            className="relative flex h-full w-full max-w-md flex-col border-l border-hairline bg-surface shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-hairline px-6 py-5">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                  {editingBook ? "Edit Entry" : "New Entry"}
                </p>
                <h2 className="mt-0.5 font-serif text-2xl font-medium tracking-tight text-ink">
                  {editingBook ? "Update book" : "Add to your shelf"}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close panel"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-hairline text-ink-muted transition-colors hover:border-hairline-strong hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Form body */}
            <form
              onSubmit={handleSubmit}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl border border-rose-200 bg-rose-50/80 px-4 py-2.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                  >
                    {error}
                  </motion.div>
                )}

                {/* Title */}
                <div>
                  <label
                    htmlFor="book-title"
                    className="block text-xs font-medium text-ink-secondary"
                  >
                    Title
                  </label>
                  <input
                    id="book-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Invisible Cities"
                    autoFocus
                    className="mt-1.5 w-full rounded-xl border border-hairline bg-paper px-3.5 py-2.5 font-serif text-base text-ink placeholder:font-sans placeholder:text-sm placeholder:text-ink-muted/70 transition-colors focus:border-ink/40 focus:outline-none focus:ring-2 focus:ring-ink/10"
                  />
                </div>

                {/* Author */}
                <div>
                  <label
                    htmlFor="book-author"
                    className="block text-xs font-medium text-ink-secondary"
                  >
                    Author
                  </label>
                  <input
                    id="book-author"
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="e.g. Italo Calvino"
                    className="mt-1.5 w-full rounded-xl border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 transition-colors focus:border-ink/40 focus:outline-none focus:ring-2 focus:ring-ink/10"
                  />
                </div>

                {/* Status (Tap Pill Glide) */}
                <div>
                  <span className="block text-xs font-medium text-ink-secondary">
                    Reading status
                  </span>
                  <div className="mt-2">
                    <TapPillGlide
                      layoutId="drawer-status-pill"
                      fullWidth
                      size="sm"
                      value={status}
                      onChange={setStatus}
                      options={STATUS_ORDER.map((s) => ({
                        value: s,
                        label:
                          s === "want_to_read"
                            ? "Want to Read"
                            : BOOK_STATUS_META[s].label,
                        dotClass: BOOK_STATUS_META[s].dotClass,
                      }))}
                    />
                  </div>
                </div>

                {/* Spine color swatches */}
                <div>
                  <span className="block text-xs font-medium text-ink-secondary">
                    Cloth binding
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {SPINE_SWATCHES.map((swatch) => {
                      const active = coverHue === swatch.hue;
                      return (
                        <button
                          key={swatch.hue}
                          type="button"
                          title={swatch.name}
                          aria-label={`Select ${swatch.name} cover color`}
                          aria-pressed={active}
                          onClick={() => setCoverHue(swatch.hue)}
                          style={{ background: swatch.bg }}
                          className={cn(
                            "h-7 w-7 cursor-pointer rounded-full transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40",
                            active
                              ? "scale-110 ring-2 ring-ink ring-offset-2 ring-offset-surface"
                              : "opacity-80 hover:opacity-100"
                          )}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <label
                    htmlFor="book-tags"
                    className="block text-xs font-medium text-ink-secondary"
                  >
                    Tags
                    <span className="ml-1.5 font-normal text-ink-muted">
                      (press Enter to add)
                    </span>
                  </label>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 rounded-xl border border-hairline bg-paper px-3 py-2 focus-within:border-ink/40 focus-within:ring-2 focus-within:ring-ink/10">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-ink"
                      >
                        #{tag}
                        <button
                          type="button"
                          onClick={() =>
                            setTags((prev) => prev.filter((t) => t !== tag))
                          }
                          aria-label={`Remove tag ${tag}`}
                          className="cursor-pointer rounded-full text-ink-muted hover:text-ink"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                    <input
                      id="book-tags"
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={handleTagKeyDown}
                      placeholder={tags.length === 0 ? "fiction, essays, sci-fi…" : "Add tag"}
                      className="min-w-[110px] flex-1 bg-transparent py-0.5 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none"
                    />
                    {tagInput.trim() && (
                      <button
                        type="button"
                        onClick={() => addTag(tagInput)}
                        aria-label="Add tag"
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-accent text-accent-ink"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {availableSuggestions.length > 0 && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-ink-muted">Recent:</span>
                      {availableSuggestions.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => addTag(tag)}
                          className="cursor-pointer rounded-full border border-dashed border-hairline-strong px-2 py-0.5 text-[11px] text-ink-muted transition-colors hover:border-ink/40 hover:text-ink"
                        >
                          + {tag}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Personal note / reflection */}
                <div>
                  <label
                    htmlFor="book-notes"
                    className="block text-xs font-medium text-ink-secondary"
                  >
                    Reflection
                    <span className="ml-1.5 font-normal text-ink-muted">
                      (optional)
                    </span>
                  </label>
                  <textarea
                    id="book-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="A line worth remembering, or why you picked this up…"
                    className="mt-1.5 w-full resize-none rounded-xl border border-hairline bg-paper px-3.5 py-2.5 font-serif text-sm leading-relaxed text-ink placeholder:font-sans placeholder:text-ink-muted/70 transition-colors focus:border-ink/40 focus:outline-none focus:ring-2 focus:ring-ink/10"
                  />
                </div>
              </div>

              {/* Footer actions (pinned so always visible without scrolling) */}
              <div className="shrink-0 space-y-2.5 border-t border-hairline bg-surface px-6 py-4">
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="cursor-pointer rounded-full px-4 py-2.5 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
                  >
                    Cancel
                  </button>
                  <ButtonToProgress
                    state={submitState}
                    idleLabel={editingBook ? "Save changes" : "Add to shelf"}
                    loadingLabel={editingBook ? "Updating…" : "Adding…"}
                    successLabel={editingBook ? "Updated" : "Added!"}
                  />
                </div>

                {editingBook && onDelete && (
                  <HoldToConfirm
                    label="Hold to remove from shelf"
                    holdingLabel="Keep holding to remove…"
                    doneLabel="Removed"
                    onConfirm={async () => {
                      await onDelete(editingBook);
                      onClose();
                    }}
                  />
                )}
              </div>
            </form>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
