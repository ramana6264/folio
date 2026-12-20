"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Plus,
  LayoutGrid,
  List,
  LogOut,
  Tag,
  Check,
  BookOpen,
  X,
  RotateCcw,
} from "lucide-react";
import {
  BOOK_STATUS_META,
  type BookDTO,
  type BookStatus,
  type ShelfStats as ShelfStatsType,
  type UserDTO,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/providers/ThemeProvider";
import { toast } from "@/components/providers/ToastProvider";
import { ToggleSquashSwitch, ToggleSquashSegmented } from "@/components/motion/ToggleSquash";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { TapPillGlide } from "@/components/motion/TapPillGlide";
import { SearchExpand } from "@/components/motion/SearchExpand";
import { OriginAwareMenu } from "@/components/motion/OriginAwareMenu";
import { BookSkeleton } from "@/components/motion/BookSkeleton";
import { ShelfStats } from "./ShelfStats";
import { BookCard } from "./BookCard";
import { BookDrawer } from "./BookDrawer";

interface DashboardClientProps {
  user: UserDTO;
}

type StatusFilter = "all" | BookStatus | "favorites";

export function DashboardClient({ user }: DashboardClientProps) {
  const router = useRouter();
  const { theme, toggleTheme, mounted } = useTheme();

  const [books, setBooks] = useState<BookDTO[]>([]);
  const [stats, setStats] = useState<ShelfStatsType>({
    total: 0,
    want_to_read: 0,
    reading: 0,
    completed: 0,
    favorites: 0,
  });
  const [allTags, setAllTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [activeTag, setActiveTag] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");

  const [tagMenuOpen, setTagMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<BookDTO | null>(null);

  // Debounce search query smoothly
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery.trim()), 200);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Persist preferred view mode
  useEffect(() => {
    const saved = window.localStorage.getItem("folio-view");
    if (saved === "grid" || saved === "list") {
      setView(saved);
    }
  }, []);

  const handleViewChange = (next: "grid" | "list") => {
    setView(next);
    window.localStorage.setItem("folio-view", next);
  };

  const fetchBooks = useCallback(async () => {
    setFetchError(null);
    const params = new URLSearchParams();
    if (statusFilter === "favorites") {
      params.set("favorite", "true");
    } else if (statusFilter !== "all") {
      params.set("status", statusFilter);
    }
    if (activeTag !== "all") {
      params.set("tag", activeTag);
    }
    if (debouncedQuery) {
      params.set("q", debouncedQuery);
    }

    try {
      const res = await fetch(`/api/books?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error ?? "Unable to load your collection.");
      }
      setBooks(data.books ?? []);
      setStats(
        data.stats ?? {
          total: 0,
          want_to_read: 0,
          reading: 0,
          completed: 0,
          favorites: 0,
        }
      );
      setAllTags(data.tags ?? []);
    } catch (err) {
      setFetchError(
        err instanceof Error ? err.message : "Could not load your books."
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, activeTag, debouncedQuery, router]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const handleOpenAdd = () => {
    setEditingBook(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (book: BookDTO) => {
    setEditingBook(book);
    setDrawerOpen(true);
  };

  const handleSaveBook = async (
    payload: {
      title: string;
      author: string;
      status: BookStatus;
      tags: string[];
      notes: string;
      coverHue: number;
    },
    editingId?: string
  ) => {
    const isEdit = Boolean(editingId);
    const res = await fetch(
      isEdit ? `/api/books/${editingId}` : "/api/books",
      {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error ?? "Could not save this book.");
    }
    toast(isEdit ? "Book updated." : `"${payload.title}" added to your shelf.`);
    await fetchBooks();
  };

  const handleStatusChange = async (book: BookDTO, nextStatus: BookStatus) => {
    if (book.status === nextStatus) return;

    // Optimistic update
    const prevBooks = books;
    const prevStats = stats;
    setBooks((curr) => {
      const updated = curr.map((b) =>
        b.id === book.id ? { ...b, status: nextStatus, updatedAt: new Date().toISOString() } : b
      );
      if (statusFilter !== "all" && statusFilter !== "favorites" && statusFilter !== nextStatus) {
        return updated.filter((b) => b.id !== book.id);
      }
      return updated;
    });
    setStats((s) => ({
      ...s,
      [book.status]: Math.max(0, s[book.status] - 1),
      [nextStatus]: s[nextStatus] + 1,
    }));

    try {
      const res = await fetch(`/api/books/${book.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error("Failed to update status.");
      toast(`Moved to ${BOOK_STATUS_META[nextStatus].label}`);
    } catch {
      setBooks(prevBooks);
      setStats(prevStats);
      toast("Couldn't update status. Please try again.", "error");
    }
  };

  const handleFavoriteToggle = async (book: BookDTO) => {
    const nextFav = !book.isFavorite;
    const prevBooks = books;
    const prevStats = stats;

    setBooks((curr) => {
      const updated = curr.map((b) =>
        b.id === book.id ? { ...b, isFavorite: nextFav } : b
      );
      if (statusFilter === "favorites" && !nextFav) {
        return updated.filter((b) => b.id !== book.id);
      }
      return updated;
    });
    setStats((s) => ({
      ...s,
      favorites: Math.max(0, s.favorites + (nextFav ? 1 : -1)),
    }));

    try {
      const res = await fetch(`/api/books/${book.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFavorite: nextFav }),
      });
      if (!res.ok) throw new Error("Failed to update favorite.");
    } catch {
      setBooks(prevBooks);
      setStats(prevStats);
      toast("Couldn't save favorite state.", "error");
    }
  };

  const handleDeleteBook = async (book: BookDTO) => {
    const res = await fetch(`/api/books/${book.id}`, { method: "DELETE" });
    if (!res.ok) {
      toast("Couldn't remove book. Please try again.", "error");
      return;
    }
    toast(`Removed "${book.title}"`, "info");
    await fetchBooks();
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const resetFilters = () => {
    setStatusFilter("all");
    setActiveTag("all");
    setSearchQuery("");
    setDebouncedQuery("");
  };

  const hasActiveFilters =
    statusFilter !== "all" || activeTag !== "all" || Boolean(debouncedQuery);

  const firstName = useMemo(() => user.name.trim().split(/\s+/)[0] || "Reader", [user.name]);
  const userInitial = (user.name.trim()[0] || "R").toUpperCase();

  return (
    <div className="min-h-screen bg-paper">
      {/* Calm sticky header */}
      <header className="sticky top-0 z-30 border-b border-hairline bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 focus-visible:outline-none"
          >
            <span className="font-serif text-2xl font-medium tracking-tight text-ink">
              Folio.
            </span>
          </Link>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* #8 Search expand */}
            <SearchExpand
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search books… (⌘K)"
            />

            {/* #1 Toggle squash theme switch */}
            {mounted && (
              <ToggleSquashSwitch
                checked={theme === "dark"}
                onToggle={toggleTheme}
                ariaLabel="Toggle dark mode"
              />
            )}

            {/* #7 Origin-aware user menu */}
            <OriginAwareMenu
              open={userMenuOpen}
              onClose={() => setUserMenuOpen(false)}
              origin="top-right"
              menuClassName="min-w-[220px]"
              trigger={
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((o) => !o)}
                  aria-label="Account menu"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-hairline-strong bg-surface font-serif text-sm font-semibold text-ink transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
                >
                  {userInitial}
                </button>
              }
            >
              <div className="px-3 py-2">
                <p className="truncate text-sm font-medium text-ink">
                  {user.name}
                </p>
                <p className="truncate text-xs text-ink-muted">{user.email}</p>
              </div>
              <div className="my-1 h-px bg-hairline" />
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </OriginAwareMenu>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        {/* Welcome heading + Primary CTA */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-ink-muted">
              Personal Shelf
            </p>
            <h1 className="mt-1 font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">
              {firstName}&apos;s library
            </h1>
          </div>

          {/* #3 Magnetic button */}
          <MagneticButton
            onClick={handleOpenAdd}
            className="h-11 self-start bg-accent px-5 text-sm font-medium text-accent-ink shadow-sm hover:opacity-92 sm:self-auto"
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} />
            <span>Add book</span>
          </MagneticButton>
        </div>

        {/* Calm summary insight strip */}
        <ShelfStats
          stats={stats}
          activeFilter={statusFilter}
          loading={loading}
          onSelectFilter={(key) => {
            setStatusFilter(key as StatusFilter);
          }}
        />

        {/* Filter & view toolbar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex max-w-full flex-wrap items-center gap-2.5">
            {/* #4 Tap pill glide status filters */}
            <TapPillGlide<StatusFilter>
              layoutId="dashboard-status-pill"
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: "all", label: "All", count: stats.total },
                {
                  value: "want_to_read",
                  label: "Want to Read",
                  count: stats.want_to_read,
                  dotClass: "bg-amber-500",
                },
                {
                  value: "reading",
                  label: "Reading",
                  count: stats.reading,
                  dotClass: "bg-blue-600 dark:bg-blue-400",
                },
                {
                  value: "completed",
                  label: "Completed",
                  count: stats.completed,
                  dotClass: "bg-emerald-600 dark:bg-emerald-400",
                },
                {
                  value: "favorites",
                  label: "Favorites",
                  count: stats.favorites,
                  dotClass: "bg-rose-heart",
                },
              ]}
            />

            {/* #7 Origin-aware tag filter menu */}
            {allTags.length > 0 && (
              <OriginAwareMenu
                open={tagMenuOpen}
                onClose={() => setTagMenuOpen(false)}
                origin="top-left"
                menuClassName="max-h-64 min-w-[190px] overflow-y-auto"
                trigger={
                  <div
                    className={cn(
                      "inline-flex h-9 items-center rounded-full border text-xs font-medium transition-colors",
                      activeTag !== "all"
                        ? "border-ink/30 bg-accent text-accent-ink"
                        : "border-hairline bg-surface/80 text-ink-secondary hover:border-hairline-strong hover:text-ink"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setTagMenuOpen((o) => !o)}
                      className={cn(
                        "inline-flex h-full cursor-pointer items-center gap-1.5 rounded-full pl-3.5",
                        activeTag !== "all" ? "pr-1.5" : "pr-3.5"
                      )}
                    >
                      <Tag className="h-3.5 w-3.5" />
                      <span>{activeTag === "all" ? "Tags" : `#${activeTag}`}</span>
                    </button>
                    {activeTag !== "all" && (
                      <button
                        type="button"
                        aria-label="Clear tag filter"
                        onClick={() => {
                          setActiveTag("all");
                          setTagMenuOpen(false);
                        }}
                        className="mr-1.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full hover:bg-white/20"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                }
              >
                <div className="flex flex-col gap-0.5">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setActiveTag("all");
                      setTagMenuOpen(false);
                    }}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors",
                      activeTag === "all"
                        ? "bg-surface-muted text-ink"
                        : "text-ink-secondary hover:bg-surface-hover"
                    )}
                  >
                    <span>All tags</span>
                    {activeTag === "all" && <Check className="h-3.5 w-3.5" />}
                  </button>
                  <div className="my-1 h-px bg-hairline" />
                  {allTags.map((tag) => {
                    const selected = activeTag === tag;
                    return (
                      <button
                        key={tag}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setActiveTag(tag);
                          setTagMenuOpen(false);
                        }}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors",
                          selected
                            ? "bg-surface-muted text-ink"
                            : "text-ink-secondary hover:bg-surface-hover"
                        )}
                      >
                        <span className="truncate">#{tag}</span>
                        {selected && <Check className="h-3.5 w-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </OriginAwareMenu>
            )}
          </div>

          {/* #1 Toggle squash view switcher */}
          <ToggleSquashSegmented
            layoutId="view-mode-squash"
            value={view}
            onChange={handleViewChange}
            options={[
              {
                value: "grid",
                label: "Grid view",
                icon: <LayoutGrid className="h-3.5 w-3.5" />,
              },
              {
                value: "list",
                label: "List view",
                icon: <List className="h-3.5 w-3.5" />,
              },
            ]}
          />
        </div>

        {/* Error banner */}
        {fetchError && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/80 px-5 py-4 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/35 dark:text-rose-200">
            <p>{fetchError}</p>
            <button
              type="button"
              onClick={fetchBooks}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rose-300 bg-white px-3.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {/* #5 Skeleton handoff -> Books Grid / List */}
        <AnimatePresence mode="wait">
          {loading ? (
            <BookSkeleton key="loading" view={view} count={6} />
          ) : books.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-hairline-strong bg-surface/50 px-6 py-20 text-center"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-hairline bg-surface text-ink-muted shadow-xs">
                <BookOpen className="h-6 w-6" strokeWidth={1.6} />
              </div>
              <h2 className="mt-5 font-serif text-2xl font-medium text-ink">
                {hasActiveFilters
                  ? "No books match this view"
                  : "Your shelf is waiting"}
              </h2>
              <p className="mt-2 max-w-sm text-sm text-ink-muted">
                {hasActiveFilters
                  ? "Try clearing your search or switching reading filters to see more of your collection."
                  : "Add the book on your nightstand, a favorite you revisit, or the next story on your mind."}
              </p>
              <div className="mt-6 flex items-center gap-3">
                {hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="cursor-pointer rounded-full border border-hairline-strong bg-surface px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface-muted"
                  >
                    Clear filters
                  </button>
                ) : (
                  <MagneticButton
                    onClick={handleOpenAdd}
                    className="h-10 bg-accent px-5 text-sm font-medium text-accent-ink"
                  >
                    <Plus className="h-4 w-4" />
                    Add your first book
                  </MagneticButton>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={`books-${view}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className={
                view === "grid"
                  ? "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
                  : "flex flex-col gap-3"
              }
            >
              <AnimatePresence initial={false}>
                {books.map((book, idx) => (
                  <BookCard
                    key={book.id}
                    book={book}
                    view={view}
                    index={idx}
                    activeTag={activeTag}
                    onTagClick={setActiveTag}
                    onStatusChange={handleStatusChange}
                    onFavoriteToggle={handleFavoriteToggle}
                    onEdit={handleOpenEdit}
                    onDelete={handleDeleteBook}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Slide-over Add / Edit Book Drawer */}
      <BookDrawer
        open={drawerOpen}
        editingBook={editingBook}
        suggestedTags={allTags}
        onClose={() => setDrawerOpen(false)}
        onSubmit={handleSaveBook}
        onDelete={handleDeleteBook}
      />
    </div>
  );
}
