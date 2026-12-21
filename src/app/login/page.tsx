"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { useTheme } from "@/lib/useTheme";

type AuthMode = "signin" | "signup" | "forgot";

export default function LoginPage() {
  const router = useRouter();
  const { dark, toggleDark } = useTheme();
  const supabase = createClient();

  const [mode, setMode] = useState<AuthMode>("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function switchMode(next: AuthMode) {
    setMode(next);
    setError(null);
    setMessage(null);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (mode === "signin") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        router.push("/dashboard");
        router.refresh();
      } else if (mode === "signup") {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName.trim() || "Student" },
          },
        });
        if (signUpError) throw signUpError;
        setMessage("Account created! Check your email to confirm, or sign in now.");
        setMode("signin");
      } else {
        const redirectTo = `${window.location.origin}/reset-password`;
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          { redirectTo }
        );
        if (resetError) throw resetError;
        setMessage(
          "Password reset link sent! Check your email inbox (and spam folder) to set a new password."
        );
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const pageBg = dark ? "#000000" : "#fafafa";
  const cardBg = dark ? "#0a0a0a" : "#ffffff";
  const borderCol = dark ? "#262626" : "#e5e5e5";
  const textCol = dark ? "#ffffff" : "#000000";
  const mutedCol = dark ? "#a3a3a3" : "#525252";
  const inputBg = dark ? "#171717" : "#ffffff";
  const inputBorder = dark ? "#404040" : "#d4d4d4";

  return (
    <main
      style={{ backgroundColor: pageBg, color: textCol }}
      className="flex min-h-screen items-center justify-center px-4 py-12"
    >
      <div
        style={{ backgroundColor: cardBg, borderColor: borderCol }}
        className="w-full max-w-md rounded-2xl border p-8 shadow-sm"
      >
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            style={{ color: textCol }}
            className="text-sm font-semibold underline-offset-4 hover:underline"
          >
            Back to Library Portal
          </Link>
          <button
            type="button"
            onClick={toggleDark}
            style={{
              backgroundColor: dark ? "#171717" : "#f5f5f5",
              borderColor: inputBorder,
              color: textCol,
            }}
            className="rounded-full border px-3 py-1 text-xs font-bold"
          >
            {dark ? "Light Mode" : "Dark Mode"}
          </button>
        </div>

        <h1 className="text-2xl font-extrabold tracking-tight">
          {mode === "signin"
            ? "Sign In to Library Portal"
            : mode === "signup"
              ? "Create Student Account"
              : "Reset Your Password"}
        </h1>
        <p style={{ color: mutedCol }} className="mt-1 text-sm">
          {mode === "signin"
            ? "Enter your email and password to access your account."
            : mode === "signup"
              ? "Register to reserve your study hall seat."
              : "Enter your email and we will send you a password reset link."}
        </p>

        {mode !== "forgot" && (
          <div
            style={{
              backgroundColor: dark ? "#171717" : "#f1f5f9",
              borderColor: borderCol,
            }}
            className="mt-6 grid grid-cols-2 rounded-xl border p-1"
          >
            <button
              type="button"
              onClick={() => switchMode("signin")}
              style={{
                backgroundColor: mode === "signin" ? (dark ? "#ffffff" : "#000000") : "transparent",
                color: mode === "signin" ? (dark ? "#000000" : "#ffffff") : mutedCol,
              }}
              className="rounded-lg py-2 text-sm font-bold transition"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              style={{
                backgroundColor: mode === "signup" ? (dark ? "#ffffff" : "#000000") : "transparent",
                color: mode === "signup" ? (dark ? "#000000" : "#ffffff") : mutedCol,
              }}
              className="rounded-lg py-2 text-sm font-bold transition"
            >
              Sign Up
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === "signup" && (
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                style={{
                  backgroundColor: inputBg,
                  borderColor: inputBorder,
                  color: textCol,
                }}
                className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={{
                backgroundColor: inputBg,
                borderColor: inputBorder,
                color: textCol,
              }}
              className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none"
            />
          </div>

          {mode !== "forgot" && (
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider">
                  Password
                </label>
                {mode === "signin" && (
                  <button
                    type="button"
                    onClick={() => switchMode("forgot")}
                    style={{ color: mutedCol }}
                    className="text-xs font-semibold underline-offset-4 hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                style={{
                  backgroundColor: inputBg,
                  borderColor: inputBorder,
                  color: textCol,
                }}
                className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none"
              />
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-500">
              {error}
            </div>
          )}

          {message && (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-500">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              backgroundColor: dark ? "#ffffff" : "#000000",
              color: dark ? "#000000" : "#ffffff",
            }}
            className="w-full rounded-lg py-2.5 text-sm font-bold transition disabled:opacity-60"
          >
            {loading
              ? "Please wait..."
              : mode === "signin"
                ? "Sign In"
                : mode === "signup"
                  ? "Create Account"
                  : "Send Reset Link"}
          </button>

          {mode === "forgot" && (
            <button
              type="button"
              onClick={() => switchMode("signin")}
              style={{ color: mutedCol }}
              className="w-full pt-1 text-center text-xs font-semibold underline-offset-4 hover:underline"
            >
              Back to Sign In
            </button>
          )}
        </form>
      </div>
    </main>
  );
}
