"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { useTheme } from "@/lib/useTheme";

export default function ResetPasswordPage() {
  const router = useRouter();
  const { dark, toggleDark } = useTheme();
  const supabase = createClient();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleUpdatePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });
      if (updateError) throw updateError;
      setMessage("Password updated successfully! Redirecting to login...");
      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not update password. Try requesting a new reset link."
      );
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
            href="/login"
            style={{ color: textCol }}
            className="text-sm font-semibold underline-offset-4 hover:underline"
          >
            Back to Sign In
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
          Set New Password
        </h1>
        <p style={{ color: mutedCol }} className="mt-1 text-sm">
          Enter your new password below to regain access to your account.
        </p>

        <form onSubmit={handleUpdatePassword} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider">
              New Password
            </label>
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

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your new password"
              style={{
                backgroundColor: inputBg,
                borderColor: inputBorder,
                color: textCol,
              }}
              className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none"
            />
          </div>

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
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </main>
  );
}
