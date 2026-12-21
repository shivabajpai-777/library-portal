"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useTheme } from "@/lib/useTheme";

export default function HomePage() {
  const { dark, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const isDark = mounted ? dark : true;

  const pageBg = isDark ? "#000000" : "#fafafa";
  const surfaceBg = isDark ? "#0a0a0a" : "#ffffff";
  const borderCol = isDark ? "#262626" : "#e5e5e5";
  const textCol = isDark ? "#ffffff" : "#000000";
  const mutedText = isDark ? "#a3a3a3" : "#525252";
  const primaryBtnBg = isDark ? "#ffffff" : "#000000";
  const primaryBtnText = isDark ? "#000000" : "#ffffff";

  return (
    <main style={{ minHeight: "100vh", backgroundColor: pageBg, color: textCol }}>
      <header
        style={{
          backgroundColor: surfaceBg,
          borderBottom: `1px solid ${borderCol}`,
          padding: "16px 24px",
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link href="/" style={{ fontSize: "20px", fontWeight: 700, color: textCol }}>
            Library Portal
          </Link>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              style={{
                padding: "8px 14px",
                borderRadius: "8px",
                border: `1px solid ${isDark ? "#525252" : "#d4d4d4"}`,
                backgroundColor: isDark ? "#171717" : "#f5f5f5",
                color: textCol,
                fontWeight: 700,
                fontSize: "12px",
                cursor: "pointer",
              }}
            >
              {isDark ? "Light Mode" : "Dark Mode"}
            </button>
            <Link
              href="/login"
              style={{
                padding: "8px 16px",
                borderRadius: "8px",
                backgroundColor: primaryBtnBg,
                color: primaryBtnText,
                fontWeight: 600,
                fontSize: "14px",
              }}
            >
              Student Login
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-16 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          Dedicated Study Hall & Seat Reservation
        </h1>
        <p style={{ color: mutedText }} className="mx-auto mt-4 max-w-2xl text-base">
          Reserve your preferred study cubicle from our live 90-seat hall floor
          map, choose your shift, and focus in a quiet, well-lit reading room.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link
            href="/dashboard"
            style={{
              padding: "12px 24px",
              borderRadius: "12px",
              backgroundColor: primaryBtnBg,
              color: primaryBtnText,
              fontWeight: 600,
              fontSize: "14px",
            }}
          >
            View 90-Seat Hall Map
          </Link>
          <Link
            href="/login"
            style={{
              padding: "12px 24px",
              borderRadius: "12px",
              border: `1px solid ${isDark ? "#404040" : "#d4d4d4"}`,
              backgroundColor: surfaceBg,
              color: textCol,
              fontWeight: 600,
              fontSize: "14px",
            }}
          >
            Sign In / Register
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold">Our Facilities</h2>
          <p style={{ color: mutedText }} className="mt-2 text-sm">
            Everything you need for a focused and comfortable study session.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div
            style={{ backgroundColor: surfaceBg, border: `1px solid ${borderCol}` }}
            className="rounded-2xl p-6 shadow-sm"
          >
            <h3 className="text-lg font-bold">Live 90-Seat Floor Map</h3>
            <p style={{ color: mutedText }} className="mt-2 text-sm">
              Browse 50 wall seats and 40 central study block cubicles, zoom
              into any section, and reserve open seats instantly.
            </p>
          </div>

          <div
            style={{ backgroundColor: surfaceBg, border: `1px solid ${borderCol}` }}
            className="rounded-2xl p-6 shadow-sm"
          >
            <h3 className="text-lg font-bold">Comfortable Seating</h3>
            <p style={{ color: mutedText }} className="mt-2 text-sm">
              Individual partitioned study cubicles with cushioned chairs
              designed for long, distraction-free study hours.
            </p>
          </div>

          <div
            style={{ backgroundColor: surfaceBg, border: `1px solid ${borderCol}` }}
            className="rounded-2xl p-6 shadow-sm"
          >
            <h3 className="text-lg font-bold">Quiet Study Environment</h3>
            <p style={{ color: mutedText }} className="mt-2 text-sm">
              A peaceful, disciplined reading hall with flexible morning,
              evening, night, and full-day shift options.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
