export type BookStatus = "want_to_read" | "reading" | "completed";

export interface BookDTO {
  id: string;
  title: string;
  author: string;
  tags: string[];
  status: BookStatus;
  isFavorite: boolean;
  notes: string;
  coverHue: number;
  createdAt: string;
  updatedAt: string;
}

export interface ShelfStats {
  total: number;
  want_to_read: number;
  reading: number;
  completed: number;
  favorites: number;
}

export interface UserDTO {
  id: string;
  name: string;
  email: string;
}

export const BOOK_STATUS_META: Record<
  BookStatus,
  {
    label: string;
    shortLabel: string;
    dotClass: string;
    badgeClass: string;
    description: string;
  }
> = {
  want_to_read: {
    label: "Want to Read",
    shortLabel: "Saved",
    dotClass: "bg-amber-500",
    badgeClass:
      "bg-amber-100/80 text-amber-800 border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60",
    description: "Waiting quietly on your shelf",
  },
  reading: {
    label: "Reading",
    shortLabel: "Reading",
    dotClass: "bg-blue-600 dark:bg-blue-400",
    badgeClass:
      "bg-blue-100/80 text-blue-800 border-blue-200/80 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60",
    description: "Currently open on your desk",
  },
  completed: {
    label: "Completed",
    shortLabel: "Finished",
    dotClass: "bg-emerald-600 dark:bg-emerald-400",
    badgeClass:
      "bg-emerald-100/80 text-emerald-800 border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60",
    description: "Turned the final page",
  },
};

export const STATUS_ORDER: BookStatus[] = [
  "want_to_read",
  "reading",
  "completed",
];

// Curated literary bookcloth hues (warm terracotta, sage, slate, plum, ochre, ink blue, forest, burgundy)
export const SPINE_SWATCHES = [
  { name: "Burgundy", hue: 348, bg: "linear-gradient(160deg, #7f1d32 0%, #581222 100%)", accent: "#f8e7ea" },
  { name: "Ochre", hue: 34, bg: "linear-gradient(160deg, #a16207 0%, #713f12 100%)", accent: "#fef3c7" },
  { name: "Forest", hue: 152, bg: "linear-gradient(160deg, #1b4d3e 0%, #103329 100%)", accent: "#d1fae5" },
  { name: "Bookcloth Blue", hue: 215, bg: "linear-gradient(160deg, #1e3a5f 0%, #112238 100%)", accent: "#dbeafe" },
  { name: "Terracotta", hue: 18, bg: "linear-gradient(160deg, #9a3412 0%, #6c240c 100%)", accent: "#ffedd5" },
  { name: "Plum", hue: 282, bg: "linear-gradient(160deg, #581c5f 0%, #3b1240 100%)", accent: "#f3e8ff" },
  { name: "Slate", hue: 205, bg: "linear-gradient(160deg, #334155 0%, #1e293b 100%)", accent: "#e2e8f0" },
  { name: "Olive", hue: 78, bg: "linear-gradient(160deg, #4d5d28 0%, #35411b 100%)", accent: "#ecfccb" },
] as const;
