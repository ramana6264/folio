"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { MoreHorizontal, Pencil, Check, BookOpen, Bookmark, CheckCircle2 } from "lucide-react";
import {
  BOOK_STATUS_META,
  STATUS_ORDER,
  type BookDTO,
  type BookStatus,
} from "@/lib/types";
import { cn, formatRelativeDate, getAuthorInitials, getSpineSwatch } from "@/lib/utils";
import { VelocityTilt } from "@/components/motion/VelocityTilt";
import { LiquidHeart } from "@/components/motion/LiquidHeart";
import { OriginAwareMenu } from "@/components/motion/OriginAwareMenu";
import { HoldToConfirm } from "@/components/motion/HoldToConfirm";

interface BookCardProps {
  book: BookDTO;
  view: "grid" | "list";
  index: number;
  activeTag: string;
  onTagClick: (tag: string) => void;
  onStatusChange: (book: BookDTO, status: BookStatus) => void;
  onFavoriteToggle: (book: BookDTO) => void;
  onEdit: (book: BookDTO) => void;
  onDelete: (book: BookDTO) => Promise<void> | void;
}

const STATUS_ICON: Record<BookStatus, React.ReactNode> = {
  want_to_read: <Bookmark className="h-3.5 w-3.5" />,
  reading: <BookOpen className="h-3.5 w-3.5" />,
  completed: <CheckCircle2 className="h-3.5 w-3.5" />,
};

export function BookCard({
  book,
  view,
  index,
  activeTag,
  onTagClick,
  onStatusChange,
  onFavoriteToggle,
  onEdit,
  onDelete,
}: BookCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const swatch = getSpineSwatch(book.coverHue, `${book.title}-${book.author}`);
  const statusMeta = BOOK_STATUS_META[book.status];

  const handleDelete = async () => {
    await onDelete(book);
    setMenuOpen(false);
  };

  if (view === "list") {
    return (
      <motion.article
        layout="position"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.16 } }}
        transition={{
          duration: 0.34,
          delay: Math.min(index * 0.03, 0.24),
          ease: [0.22, 1, 0.36, 1],
        }}
        onClick={() => onEdit(book)}
        className="group relative flex cursor-pointer items-center gap-4 rounded-2xl border border-hairline bg-surface px-4 py-3.5 card-shadow transition-[border-color,box-shadow] duration-200 hover:border-hairline-strong hover:card-shadow-hover"
      >
        {/* Mini cloth spine cover */}
        <div
          style={{ background: swatch.bg }}
          className="relative flex h-14 w-10 shrink-0 flex-col items-center justify-between overflow-hidden rounded-md px-1 py-1.5 shadow-sm ring-1 ring-black/10"
        >
          <span className="h-full w-[2px] absolute left-1 top-0 bg-white/15" />
          <span
            style={{ color: swatch.accent }}
            className="mt-auto font-serif text-[10px] font-semibold tracking-wider opacity-90"
          >
            {getAuthorInitials(book.author)}
          </span>
        </div>

        {/* Title, author, tags */}
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-serif text-lg font-medium leading-snug text-ink">
            {book.title}
          </h3>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="truncate text-sm text-ink-secondary">
              {book.author}
            </span>
            {book.tags.slice(0, 3).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onTagClick(tag === activeTag ? "all" : tag);
                }}
                className={cn(
                  "cursor-pointer rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors",
                  activeTag === tag
                    ? "bg-accent text-accent-ink"
                    : "bg-surface-muted text-ink-muted hover:text-ink"
                )}
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>

        {/* Status selector */}
        <div className="hidden shrink-0 sm:block" onClick={(e) => e.stopPropagation()}>
          <OriginAwareMenu
            open={statusMenuOpen}
            onClose={() => setStatusMenuOpen(false)}
            origin="top-right"
            menuClassName="min-w-[176px]"
            trigger={
              <button
                type="button"
                onClick={() => setStatusMenuOpen((o) => !o)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-transform active:scale-95",
                  statusMeta.badgeClass
                )}
              >
                <span className={cn("h-1.5 w-1.5 rounded-full", statusMeta.dotClass)} />
                <span>{statusMeta.label}</span>
              </button>
            }
          >
            <div className="flex flex-col gap-0.5">
              {STATUS_ORDER.map((status) => {
                const meta = BOOK_STATUS_META[status];
                const selected = book.status === status;
                return (
                  <button
                    key={status}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onStatusChange(book, status);
                      setStatusMenuOpen(false);
                    }}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors",
                      selected
                        ? "bg-surface-muted text-ink"
                        : "text-ink-secondary hover:bg-surface-hover hover:text-ink"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dotClass)} />
                      {meta.label}
                    </span>
                    {selected && <Check className="h-3.5 w-3.5 text-ink" />}
                  </button>
                );
              })}
            </div>
          </OriginAwareMenu>
        </div>

        {/* Favorite + Menu */}
        <div className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <LiquidHeart
            active={book.isFavorite}
            onToggle={() => onFavoriteToggle(book)}
            ariaLabel={book.isFavorite ? `Remove ${book.title} from favorites` : `Favorite ${book.title}`}
          />
          <OriginAwareMenu
            open={menuOpen}
            onClose={() => setMenuOpen(false)}
            origin="top-right"
            menuClassName="min-w-[205px]"
            trigger={
              <button
                type="button"
                aria-label={`Actions for ${book.title}`}
                onClick={() => setMenuOpen((o) => !o)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
            }
          >
            <div className="flex flex-col gap-0.5">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onEdit(book);
                }}
                className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-ink-secondary transition-colors hover:bg-surface-hover hover:text-ink"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit details
              </button>
              <div className="my-1 h-px bg-hairline" />
              <div className="px-1.5 pb-1">
                <HoldToConfirm
                  compact
                  onConfirm={handleDelete}
                  label="Hold to delete"
                  holdingLabel="Keep holding…"
                />
              </div>
            </div>
          </OriginAwareMenu>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.16 } }}
      transition={{
        duration: 0.4,
        delay: Math.min(index * 0.04, 0.3),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="h-full"
    >
      <VelocityTilt maxTilt={6} disabled={menuOpen || statusMenuOpen}>
        <article
          onClick={() => onEdit(book)}
          className="group relative flex h-full cursor-pointer flex-col rounded-2xl border border-hairline bg-surface p-5 card-shadow transition-[border-color,box-shadow] duration-250 hover:border-hairline-strong hover:card-shadow-hover"
        >
          {/* Top row: Bookcloth cover thumbnail + Title/Author + Heart */}
          <div className="flex items-start gap-4">
            {/* Tactile mini hardcover */}
            <div
              style={{
                background: swatch.bg,
                transform: "translateZ(18px)",
              }}
              className="relative flex h-24 w-16 shrink-0 flex-col justify-between overflow-hidden rounded-lg p-2 shadow-md ring-1 ring-black/15 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:-rotate-1"
            >
              {/* Book spine crease highlight */}
              <span className="pointer-events-none absolute inset-y-0 left-1.5 w-[2px] bg-white/18" />
              <span className="pointer-events-none absolute inset-y-0 left-0 w-1.5 bg-black/20" />
              {/* Subtle gilt corner rule */}
              <span
                style={{ backgroundColor: swatch.accent }}
                className="ml-1.5 h-[1.5px] w-5 rounded-full opacity-45"
              />
              <span
                style={{ color: swatch.accent }}
                className="ml-1.5 font-serif text-xs font-medium tracking-wider opacity-90"
              >
                {getAuthorInitials(book.author)}
              </span>
            </div>

            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="line-clamp-2 font-serif text-xl font-medium leading-tight tracking-tight text-ink">
                  {book.title}
                </h3>
                <div onClick={(e) => e.stopPropagation()} className="-mr-1.5 -mt-1 shrink-0">
                  <LiquidHeart
                    active={book.isFavorite}
                    onToggle={() => onFavoriteToggle(book)}
                    ariaLabel={
                      book.isFavorite
                        ? `Remove ${book.title} from favorites`
                        : `Favorite ${book.title}`
                    }
                  />
                </div>
              </div>
              <p className="mt-1 truncate text-sm text-ink-secondary">
                {book.author}
              </p>
              <p className="mt-1 text-[11px] text-ink-muted">
                Updated {formatRelativeDate(book.updatedAt)}
              </p>
            </div>
          </div>

          {/* Optional reflection snippet */}
          {book.notes && (
            <p className="mt-4 line-clamp-2 border-l-2 border-hairline-strong pl-3 font-serif text-[13.5px] italic leading-relaxed text-ink-secondary">
              &ldquo;{book.notes}&rdquo;
            </p>
          )}

          {/* Tags */}
          {book.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {book.tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onTagClick(tag === activeTag ? "all" : tag);
                  }}
                  className={cn(
                    "cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors",
                    activeTag === tag
                      ? "bg-accent text-accent-ink"
                      : "bg-surface-muted text-ink-muted hover:bg-hairline hover:text-ink"
                  )}
                >
                  #{tag}
                </button>
              ))}
            </div>
          )}

          {/* Footer: Quick Status selector + Origin-aware action menu */}
          <div
            className="mt-auto flex items-center justify-between gap-2 pt-5"
            onClick={(e) => e.stopPropagation()}
          >
            <OriginAwareMenu
              open={statusMenuOpen}
              onClose={() => setStatusMenuOpen(false)}
              origin="bottom-left"
              menuClassName="min-w-[180px]"
              trigger={
                <button
                  type="button"
                  onClick={() => setStatusMenuOpen((o) => !o)}
                  aria-label={`Change reading status for ${book.title}`}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all hover:opacity-90 active:scale-95",
                    statusMeta.badgeClass
                  )}
                >
                  <span className={cn("h-1.5 w-1.5 rounded-full", statusMeta.dotClass)} />
                  <span>{statusMeta.label}</span>
                </button>
              }
            >
              <div className="flex flex-col gap-0.5">
                <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                  Reading status
                </p>
                {STATUS_ORDER.map((status) => {
                  const meta = BOOK_STATUS_META[status];
                  const selected = book.status === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onStatusChange(book, status);
                        setStatusMenuOpen(false);
                      }}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors",
                        selected
                          ? "bg-surface-muted text-ink"
                          : "text-ink-secondary hover:bg-surface-hover hover:text-ink"
                      )}
                    >
                      <span className="flex items-center gap-2">
                        {STATUS_ICON[status]}
                        {meta.label}
                      </span>
                      {selected && <Check className="h-3.5 w-3.5" />}
                    </button>
                  );
                })}
              </div>
            </OriginAwareMenu>

            <OriginAwareMenu
              open={menuOpen}
              onClose={() => setMenuOpen(false)}
              origin="bottom-right"
              menuClassName="min-w-[210px]"
              trigger={
                <button
                  type="button"
                  aria-label={`More actions for ${book.title}`}
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              }
            >
              <div className="flex flex-col gap-0.5">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit(book);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-ink-secondary transition-colors hover:bg-surface-hover hover:text-ink"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit book details
                </button>
                <div className="my-1 h-px bg-hairline" />
                <div className="px-1.5 pb-1">
                  <HoldToConfirm
                    compact
                    onConfirm={handleDelete}
                    label="Hold to delete"
                    holdingLabel="Keep holding…"
                  />
                </div>
              </div>
            </OriginAwareMenu>
          </div>
        </article>
      </VelocityTilt>
    </motion.div>
  );
}
