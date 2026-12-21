"use client";

import { useState, useTransition } from "react";
import { releaseSeatReservationAction } from "@/app/dashboard/actions";

export type ActiveReservationItem = {
  id: string;
  seat_id: string;
  shift: string;
  status: string;
  created_at?: string;
  seat_number?: string;
  section?: string;
};

export function ActiveReservationsCard({
  reservations,
}: {
  reservations: ActiveReservationItem[];
}) {
  const [items, setItems] = useState<ActiveReservationItem[]>(reservations);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleRelease(reservationId: string, seatId: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await releaseSeatReservationAction(reservationId, seatId);
      if (res.ok) {
        setItems((prev) => prev.filter((r) => r.id !== reservationId));
        setFeedback({ type: "success", text: res.message });
      } else {
        setFeedback({ type: "error", text: res.message });
      }
    });
  }

  return (
    <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4 text-white">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-200">
          My Active Reservations
        </h3>
        <span className="text-xs text-neutral-400">{items.length} active</span>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-neutral-400">
          You have no active seat reservations right now. Select an open seat on the map above to book.
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-xs"
            >
              <div>
                <span className="font-bold text-white">
                  Seat {r.seat_number ?? r.seat_id}
                </span>
                {r.section && (
                  <span className="ml-2 text-neutral-400">({r.section})</span>
                )}
                <span className="ml-2 rounded bg-neutral-800 px-2 py-0.5 font-medium text-neutral-200">
                  {r.shift.replace("_", " ")}
                </span>
              </div>

              <button
                type="button"
                disabled={isPending}
                onClick={() => handleRelease(r.id, r.seat_id)}
                className="rounded-md border border-red-800 bg-red-950 px-3 py-1 font-semibold text-red-200 transition hover:bg-red-900 disabled:opacity-50"
              >
                {isPending ? "Releasing..." : "Release Seat"}
              </button>
            </div>
          ))}
        </div>
      )}

      {feedback && (
        <div
          className={`mt-3 rounded-lg border px-3 py-2 text-xs font-medium ${
            feedback.type === "success"
              ? "border-emerald-700 bg-emerald-950/60 text-emerald-200"
              : "border-red-700 bg-red-950/60 text-red-200"
          }`}
        >
          {feedback.text}
        </div>
      )}
    </div>
  );
}
