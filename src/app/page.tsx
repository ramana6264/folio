import Link from "next/link";
import { ArrowRight, Sparkles, ShieldCheck, Layers } from "lucide-react";
import { getSessionFromCookies } from "@/lib/auth";
import { LandingShelfPreview } from "@/components/books/LandingShelfPreview";

export default async function HomePage() {
  const session = await getSessionFromCookies();

  return (
    <div className="min-h-screen bg-paper">
      {/* Top nav */}
      <header className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="font-serif text-2xl font-medium tracking-tight text-ink"
        >
          Folio.
        </Link>
        <nav className="flex items-center gap-3">
          {session ? (
            <Link
              href="/dashboard"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-accent-ink transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              Open shelf
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-4 py-2 text-sm font-medium text-ink-secondary transition-colors hover:text-ink"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-accent px-5 text-sm font-medium text-accent-ink transition-transform hover:scale-[1.02] active:scale-[0.98]"
              >
                Start reading
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </nav>
      </header>

      {/* Hero */}
      <main className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-8 sm:pt-16">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink-muted">
            Personal Book Manager
          </p>
          <h1 className="mt-4 font-serif text-5xl font-medium leading-[1.08] tracking-tight text-ink sm:text-6xl">
            Read gently.
            <br />
            <span className="italic text-ink-secondary">Keep every story close.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-lg text-base leading-relaxed text-ink-secondary sm:text-lg">
            A calm, tactile sanctuary to catalog your books, mark your progress,
            and reflect on what stays with you — free from noise and clutter.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={session ? "/dashboard" : "/signup"}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-7 text-sm font-medium text-accent-ink shadow-sm transition-all hover:-translate-y-0.5 hover:opacity-92 active:translate-y-0"
            >
              {session ? "Go to my library" : "Create your free shelf"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            {!session && (
              <Link
                href="/login"
                className="inline-flex h-12 items-center rounded-full border border-hairline-strong bg-surface px-6 text-sm font-medium text-ink transition-colors hover:bg-surface-hover"
              >
                I have an account
              </Link>
            )}
          </div>
        </div>

        {session && (
          <div className="mt-14 sm:mt-16">
            <LandingShelfPreview />
          </div>
        )}

        {/* Three quiet pillars */}
        <section className="mx-auto mt-20 grid max-w-4xl grid-cols-1 gap-6 border-t border-hairline pt-12 sm:grid-cols-3">
          <div>
            <Layers className="h-4 w-4 text-ink-muted" />
            <h3 className="mt-3 font-serif text-lg font-medium text-ink">
              Effortless shelves
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
              Organize by Want to Read, Reading, and Completed. Filter instantaneously by tag, favorite, or search.
            </p>
          </div>
          <div>
            <Sparkles className="h-4 w-4 text-ink-muted" />
            <h3 className="mt-3 font-serif text-lg font-medium text-ink">
              Tactile by design
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
              Spring-driven pills, magnetic controls, velocity-tilted covers, and hold-to-confirm safety make every gesture feel intentional.
            </p>
          </div>
          <div>
            <ShieldCheck className="h-4 w-4 text-ink-muted" />
            <h3 className="mt-3 font-serif text-lg font-medium text-ink">
              Privately yours
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
              Backed by MongoDB with salted bcrypt hashes and signed HTTP-only JWT sessions scoped strictly to your account.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-hairline py-8 text-center text-xs text-ink-muted">
        <p>Folio — Built for Thumbstack&apos;s Personal Book Manager assignment.</p>
      </footer>
    </div>
  );
}
