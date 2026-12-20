# Folio — Personal Book Manager

A calm, tactile full-stack **Personal Book Manager** built for the Thumbstack assignment using **Next.js (App Router)**, **MongoDB + Mongoose**, **JWT (`jose`)**, **Tailwind CSS v4**, and **Framer Motion**.

> *"Simple can be harder than complex. But it's worth it because once you get there, you can move mountains."*

---

## Features

### 1. Secure Authentication (JWT done right)
- **Sign up, Log in, Log out** with `bcryptjs` password hashing (12 salt rounds).
- Signed **HS256 JWT** stored in an `httpOnly`, `SameSite=Lax`, `Secure` (production) cookie via `jose`.
- **Edge Middleware** (`src/middleware.ts`) protects `/dashboard` and redirects authenticated users away from `/login` and `/signup`.
- **API-level authorization**: Every `/api/books/**` endpoint independently verifies the session cookie and scopes every Mongoose query strictly by `userId`.

### 2. Book Collection
- **Add, edit, and delete** books with title, author, reading status, tags, optional personal reflection note, and cloth spine binding color.
- **Statuses**: `Want to Read`, `Reading`, `Completed` — changeable inline right from the card or inside the edit drawer.
- **Filtering & Search**: Filter by reading status, Favorites, tag chips/popover, or live search across title, author, and tags (`⌘K` / `Ctrl+K`).
- **Grid & List views** persisted to `localStorage`.

### 3. Quiet Dashboard
- Minimal editorial summary strip displaying Total, Want to Read, Currently Reading, Completed counts, and a gentle completion progress hairline.
- Animated numeric counters with `tabular-nums`.

### 4. Intentional Micro-Interactions
All ten requested motion details are woven naturally into the interface (with full `prefers-reduced-motion` support):

| # | Interaction | Where it lives |
|---|-------------|----------------|
| 1 | **Toggle squash** | Light/Dark theme switch & Grid/List view toggle |
| 2 | **Hold to confirm** | Delete book button (card menu & edit drawer) |
| 3 | **Magnetic button** | Primary `+ Add book` CTA buttons |
| 4 | **Tap pill glide** | Status filter bar, Auth tabs, and Drawer status picker |
| 5 | **Skeleton handoff** | Shimmer skeleton cards that crossfade into real books |
| 6 | **Button to progress** | Auth & Add/Edit book submit buttons (idle → loading → checkmark) |
| 7 | **Origin aware menu** | Book card `⋯` menu, status popover, tag filter menu, user menu |
| 8 | **Search expand** | Header magnifying glass expanding into live search (`⌘K` / `Esc`) |
| 9 | **Velocity tilt** | Hardcover-inspired 3D tilt driven by pointer position & velocity |
| 10 | **Liquid heart** | Favorite button with elastic pop, ripple ring, and droplet burst |

---

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS v4 + custom editorial paper/espresso design tokens (`Newsreader` + `Plus Jakarta Sans`)
- **Motion**: Framer Motion
- **Backend**: Next.js Route Handlers (`src/app/api/**`)
- **Database**: MongoDB + Mongoose
- **Validation**: Zod
- **Auth**: `jose` (HS256 JWT) + `bcryptjs`

---

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── auth/          # signup, login, logout, me
│   │   └── books/         # GET/POST /api/books, GET/PATCH/DELETE /api/books/[id]
│   ├── dashboard/         # Protected shelf workspace
│   ├── login/             # Sign-in page
│   ├── signup/            # Registration page
│   ├── globals.css        # Design tokens, dark mode & shimmer styles
│   ├── layout.tsx         # Fonts, ThemeProvider, ToastViewport
│   └── page.tsx           # Editorial landing page with interactive preview
├── components/
│   ├── auth/              # AuthForm
│   ├── books/             # BookCard, BookDrawer, ShelfStats, DashboardClient, LandingShelfPreview
│   ├── motion/            # All 10 reusable micro-interaction components
│   └── providers/         # ThemeProvider & ToastProvider
├── lib/
│   ├── auth.ts            # JWT sign/verify & cookie helpers
│   ├── db.ts              # Serverless-safe cached Mongoose connection
│   ├── serializers.ts     # Book DTO serializer & API error formatter
│   ├── types.ts           # Shared TypeScript interfaces & spine swatches
│   ├── utils.ts           # cn(), date formatting, deterministic cloth binding
│   └── validation.ts      # Zod schemas
├── models/
│   ├── Book.ts            # Mongoose Book schema (indexed by userId, status, tags)
│   └── User.ts            # Mongoose User schema
└── middleware.ts          # Route protection
scripts/
└── seed.mjs               # Optional demo account & book seeder
```

---

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   Fill in:
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/folio
   JWT_SECRET=<your-long-random-secret-at-least-32-chars>
   ```
   Generate a secret with:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. **(Optional) Seed a demo shelf**
   Make sure MongoDB is running, then run:
   ```bash
   npm run seed
   ```
   Demo login: `reader@folio.app` / `password123`

4. **Start the development server**
   ```bash
   npm run dev
   ```
   Visit [http://localhost:3000](http://localhost:3000).

---

## Deployment (Vercel + MongoDB Atlas)

1. Push this repository to GitHub.
2. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas) and copy your connection string.
3. Import the repo in [Vercel](https://vercel.com), and add `MONGODB_URI` and `JWT_SECRET` in **Project Settings → Environment Variables**.
4. Deploy!
