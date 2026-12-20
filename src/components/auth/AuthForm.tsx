"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";
import { TapPillGlide } from "@/components/motion/TapPillGlide";
import {
  ButtonToProgress,
  type ButtonProgressState,
} from "@/components/motion/ButtonToProgress";
import { ToggleSquashSwitch } from "@/components/motion/ToggleSquash";
import { useTheme } from "@/components/providers/ThemeProvider";

type AuthMode = "login" | "signup";

interface AuthFormProps {
  initialMode: AuthMode;
}

export function AuthForm({ initialMode }: AuthFormProps) {
  const router = useRouter();
  const { theme, toggleTheme, mounted } = useTheme();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitState, setSubmitState] = useState<ButtonProgressState>("idle");

  const handleModeChange = (next: AuthMode) => {
    setMode(next);
    setError(null);
    window.history.replaceState(null, "", next === "login" ? "/login" : "/signup");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "signup" && name.trim().length < 2) {
      setError("Please enter your name (at least 2 characters).");
      return;
    }
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    if (password.length < (mode === "signup" ? 6 : 1)) {
      setError(
        mode === "signup"
          ? "Password must be at least 6 characters."
          : "Please enter your password."
      );
      return;
    }

    setSubmitState("loading");
    try {
      const endpoint =
        mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const payload =
        mode === "signup"
          ? { name: name.trim(), email: email.trim(), password }
          : { email: email.trim(), password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error ?? "Authentication failed.");
      }

      setSubmitState("success");
      setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 480);
    } catch (err) {
      setSubmitState("idle");
      setError(
        err instanceof Error ? err.message : "Something went wrong. Please try again."
      );
    }
  };

  return (
    <div className="min-h-screen bg-paper px-5 py-8 sm:px-8">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="font-serif text-lg font-medium tracking-tight text-ink">
            Folio.
          </span>
        </Link>
        {mounted && (
          <ToggleSquashSwitch
            checked={theme === "dark"}
            onToggle={toggleTheme}
            ariaLabel="Toggle color theme"
          />
        )}
      </div>

      <div className="mx-auto mt-10 grid max-w-5xl items-center gap-12 lg:mt-16 lg:grid-cols-12">
        {/* Left literary quote panel */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="hidden lg:col-span-6 lg:block"
        >
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-ink-muted">
            Personal Reading Journal
          </p>
          <h1 className="mt-4 font-serif text-5xl font-medium leading-[1.1] tracking-tight text-ink">
            A quiet shelf for the books that stay with you.
          </h1>
          <p className="mt-6 max-w-md font-serif text-lg italic leading-relaxed text-ink-secondary">
            &ldquo;Simple can be harder than complex. But it&apos;s worth it because once you get there, you can move mountains.&rdquo;
          </p>
          <div className="mt-10 flex items-center gap-3">
            <div className="flex -space-x-2">
              {["#7f1d32", "#1b4d3e", "#1e3a5f", "#a16207"].map((bg, i) => (
                <div
                  key={bg}
                  style={{ backgroundColor: bg, zIndex: 4 - i }}
                  className="h-12 w-8 rounded-md shadow-md ring-2 ring-paper"
                />
              ))}
            </div>
            <p className="text-xs text-ink-muted">
              Private by default · Secured with HTTP-only JWT
            </p>
          </div>
        </motion.div>

        {/* Right auth card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-full max-w-md lg:col-span-6"
        >
          <div className="rounded-3xl border border-hairline bg-surface p-7 card-shadow sm:p-9">
            <TapPillGlide
              layoutId="auth-mode-pill"
              fullWidth
              value={mode}
              onChange={handleModeChange}
              options={[
                { value: "login", label: "Sign in" },
                { value: "signup", label: "Create account" },
              ]}
            />

            <div className="mt-7">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={mode}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                >
                  <h2 className="font-serif text-2xl font-medium tracking-tight text-ink">
                    {mode === "login" ? "Welcome back" : "Begin your library"}
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    {mode === "login"
                      ? "Sign in to open your personal collection."
                      : "Create a quiet space for everything you read."}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50/80 px-4 py-2.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                >
                  {error}
                </motion.div>
              )}

              <AnimatePresence initial={false}>
                {mode === "signup" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <label
                      htmlFor="auth-name"
                      className="block text-xs font-medium text-ink-secondary"
                    >
                      Your name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ada Lovelace"
                      className="mt-1.5 w-full rounded-xl border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 transition-colors focus:border-ink/40 focus:outline-none focus:ring-2 focus:ring-ink/10"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-medium text-ink-secondary"
                >
                  Email address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="reader@example.com"
                  className="mt-1.5 w-full rounded-xl border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 transition-colors focus:border-ink/40 focus:outline-none focus:ring-2 focus:ring-ink/10"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-medium text-ink-secondary"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      mode === "signup" ? "new-password" : "current-password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === "signup" ? "At least 6 characters" : "Enter your password"
                    }
                    className="w-full rounded-xl border border-hairline bg-paper py-2.5 pl-3.5 pr-10 text-sm text-ink placeholder:text-ink-muted/70 transition-colors focus:border-ink/40 focus:outline-none focus:ring-2 focus:ring-ink/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Conceal secret" : "Reveal secret"}
                    title={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-ink-muted hover:text-ink"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <ButtonToProgress
                  state={submitState}
                  idleLabel={mode === "login" ? "Sign in" : "Create my shelf"}
                  loadingLabel={
                    mode === "login" ? "Signing in…" : "Creating shelf…"
                  }
                  successLabel={mode === "login" ? "Welcome back" : "All set!"}
                  className="w-full"
                />
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
