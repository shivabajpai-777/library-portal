"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useTheme } from "@/lib/useTheme";

export type AdminSeat = {
  id: string;
  seat_number: string;
  section: string;
  row_index: number;
  col_index: number;
  seat_type: "reserved" | "non_reserved";
  status: "available" | "occupied" | "maintenance";
};

export function AdminSeatManager({
  initialSeats,
}: {
  initialSeats: AdminSeat[];
}) {
  const { dark, toggleDark } = useTheme();
  const supabase = useMemo(() => createClient(), []);

  const [seats, setSeats] = useState<AdminSeat[]>(initialSeats);
  const [filter, setFilter] = useState<
    "all" | "available" | "occupied" | "maintenance"
  >("all");
  const [seatSearch, setSeatSearch] = useState<string>("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
useEffect(() => {
    const channel = supabase
      .channel("admin-seats-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "seats" },
        (payload) => {
          if (payload.eventType === "DELETE" && payload.old?.id) {
            setSeats((prev) => prev.filter((s) => s.id !== payload.old.id));
            return;
          }
          const updated = payload.new as AdminSeat | undefined;
          if (!updated?.id) return;
          setSeats((prev) => {
            const exists = prev.some((s) => s.id === updated.id);
            if (!exists) return [...prev, updated];
            return prev.map((s) => (s.id === updated.id ? updated : s));
          });
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabase]);

  const total = seats.length;
  const availableCount = seats.filter((s) => s.status === "available").length;
  const occupiedCount = seats.filter((s) => s.status === "occupied").length;
  const maintenanceCount = seats.filter(
    (s) => s.status === "maintenance"
  ).length;

  const normalizedQuery = seatSearch.trim().toLowerCase();
  const visibleSeats = seats.filter((s) => {
    const matchesStatus = filter === "all" ? true : s.status === filter;
    const matchesQuery =
      normalizedQuery.length === 0
        ? true
        : s.seat_number.toLowerCase().includes(normalizedQuery) ||
          s.section.toLowerCase().includes(normalizedQuery);
    return matchesStatus && matchesQuery;
  });

  async function updateSeat(
    seat: AdminSeat,
    updates: Partial<Pick<AdminSeat, "status" | "seat_type">>
  ) {
    setBusyId(seat.id);
    setNotice(null);

    const { error } = await supabase
      .from("seats")
      .update(updates)
      .eq("id", seat.id);

    if (error) {
      setNotice(`Error updating seat ${seat.seat_number}: ${error.message}`);
    } else {
      setSeats((prev) =>
        prev.map((s) => (s.id === seat.id ? { ...s, ...updates } : s))
      );
      setNotice(`Seat ${seat.seat_number} updated.`);
    }
    setBusyId(null);
  }

  const pageBg = dark ? "#000000" : "#fafafa";
  const cardBg = dark ? "#0a0a0a" : "#ffffff";
  const borderCol = dark ? "#262626" : "#e5e5e5";
  const textCol = dark ? "#ffffff" : "#000000";
  const mutedCol = dark ? "#a3a3a3" : "#525252";

  return (
    <main style={{ backgroundColor: pageBg, color: textCol }} className="min-h-screen">
      <header
        style={{ backgroundColor: cardBg, borderColor: borderCol }}
        className="border-b px-6 py-4"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">
              Admin Control Center
            </h1>
            <p style={{ color: mutedCol }} className="text-xs">
              Manage all 90 study hall seats, maintenance, and releases.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleDark}
              style={{
                backgroundColor: dark ? "#171717" : "#f5f5f5",
                borderColor: dark ? "#404040" : "#d4d4d4",
                color: textCol,
              }}
              className="rounded-lg border px-3 py-1.5 text-xs font-bold"
            >
              {dark ? "Light Mode" : "Dark Mode"}
            </button>
            <Link
              href="/dashboard"
              style={{
                backgroundColor: dark ? "#ffffff" : "#000000",
                color: dark ? "#000000" : "#ffffff",
              }}
              className="rounded-lg px-4 py-2 text-xs font-bold"
            >
              Back to Hall Map
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-6 px-6 py-8">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Total Seats", value: total },
            { label: "Available", value: availableCount },
            { label: "Occupied", value: occupiedCount },
            { label: "Maintenance", value: maintenanceCount },
          ].map((stat) => (
            <div
              key={stat.label}
              style={{ backgroundColor: cardBg, borderColor: borderCol }}
              className="rounded-xl border p-4"
            >
              <div style={{ color: mutedCol }} className="text-xs font-semibold uppercase">
                {stat.label}
              </div>
              <div className="mt-1 text-2xl font-extrabold">{stat.value}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(["all", "available", "occupied", "maintenance"] as const).map((f) => {
              const active = filter === f;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  style={{
                    backgroundColor: active
                      ? dark ? "#ffffff" : "#000000"
                      : dark ? "#171717" : "#f1f5f9",
                    color: active
                      ? dark ? "#000000" : "#ffffff"
                      : textCol,
                  }}
                  className="rounded-lg px-3 py-1.5 text-xs font-bold capitalize"
                >
                  {f}
                </button>
              );
            })}
            <input
              type="text"
              value={seatSearch}
              onChange={(e) => setSeatSearch(e.target.value)}
              placeholder="Search seat # or section..."
              style={{
                backgroundColor: cardBg,
                borderColor: borderCol,
                color: textCol,
              }}
              className="rounded-lg border px-3 py-1.5 text-xs font-medium outline-none"
            />
          </div>
          {notice && (
            <span className="text-xs font-semibold text-emerald-500">{notice}</span>
          )}
        </div>

        <div
          style={{ backgroundColor: cardBg, borderColor: borderCol }}
          className="overflow-x-auto rounded-2xl border"
        >
          <table className="w-full text-left text-sm">
            <thead
              style={{
                backgroundColor: dark ? "#111111" : "#f8fafc",
                borderColor: borderCol,
                color: mutedCol,
              }}
              className="border-b text-xs uppercase"
            >
              <tr>
                <th className="px-4 py-3">Seat</th>
                <th className="px-4 py-3">Section</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleSeats.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    style={{ color: mutedCol }}
                    className="px-4 py-8 text-center text-xs font-medium"
                  >
                    No seats match the current filter or search.
                  </td>
                </tr>
              ) : (
                visibleSeats.map((seat) => {
                  const isBusy = busyId === seat.id;
                  return (
                    <tr
                      key={seat.id}
                      style={{ borderColor: borderCol }}
                      className="border-b last:border-b-0"
                    >
                      <td className="px-4 py-3 font-bold">{seat.seat_number}</td>
                      <td style={{ color: mutedCol }} className="px-4 py-3">
                        {seat.section}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            updateSeat(seat, {
                              seat_type:
                                seat.seat_type === "reserved"
                                  ? "non_reserved"
                                  : "reserved",
                            })
                          }
                          style={{
                            borderColor: borderCol,
                            backgroundColor: dark ? "#171717" : "#f8fafc",
                          }}
                          className="rounded-md border px-2.5 py-1 text-xs font-semibold"
                        >
                          {seat.seat_type === "reserved"
                            ? "Reserved"
                            : "Non-Reserved"}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                            seat.status === "available"
                              ? "bg-emerald-500/15 text-emerald-400"
                              : seat.status === "occupied"
                                ? "bg-red-950 text-red-300 border border-red-800/60"
                                : "bg-yellow-400/20 text-yellow-300 border border-yellow-400/40"
                          }`}
                        >
                          {seat.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                          {seat.status !== "available" && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                updateSeat(seat, { status: "available" })
                              }
                              className="rounded bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                            >
                              Release
                            </button>
                          )}
                          {seat.status !== "maintenance" && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                updateSeat(seat, { status: "maintenance" })
                              }
                              className="rounded bg-yellow-500 px-2.5 py-1 text-xs font-semibold text-black hover:bg-yellow-400 disabled:opacity-50"
                            >
                              Maintenance
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
