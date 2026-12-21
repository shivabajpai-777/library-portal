"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import { HallMap, type HallSeat } from "@/components/HallMap";
import { reserveSeatAction } from "@/app/dashboard/actions";

type ShiftOption = "full_day" | "morning" | "evening" | "night";

export function SeatBookingSection({ initialSeats }: { initialSeats: HallSeat[] }) {
  const supabase = useMemo(() => createClient(), []);
  const [seats, setSeats] = useState<HallSeat[]>(initialSeats);
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null);
  const [shift, setShift] = useState<ShiftOption>("full_day");
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();
const selectedSeat = seats.find((seat) => seat.id === selectedSeatId) ?? null;

  function handleConfirmBooking() {
    if (!selectedSeat) return;

    setStatusMessage(null);
    startTransition(async () => {
      const result = await reserveSeatAction(selectedSeat.id, shift);
      if (result.ok) {
        setStatusMessage({ type: "success", text: result.message });
        setSelectedSeatId(null);
      } else {
        setStatusMessage({ type: "error", text: result.message });
      }
    });
  }

  useEffect(() => {
    const channel = supabase
      .channel("live-hall-seats")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "seats" },
        (payload) => {
          const nextRow = payload.new as {
            id?: string;
            seat_type?: "reserved" | "non_reserved";
            status?: "available" | "occupied" | "maintenance";
          } | null;
          if (!nextRow?.id) return;
          setSeats((prev) =>
            prev.map((s) =>
              s.id === nextRow.id
                ? {
                    ...s,
                    ...(nextRow.seat_type ? { seat_type: nextRow.seat_type } : {}),
                    ...(nextRow.status ? { status: nextRow.status } : {}),
                  }
                : s
            )
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Interactive Study Hall Seat Map
          </h2>
          <p className="text-xs text-slate-600">
            Select an available cubicle on the floor map and pick your study shift to reserve.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="shift-select" className="text-xs font-medium text-slate-700">
            Shift:
          </label>
          <select
            id="shift-select"
            value={shift}
            onChange={(e) => setShift(e.target.value as ShiftOption)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800"
          >
            <option value="full_day">Full Day</option>
            <option value="morning">Morning</option>
            <option value="evening">Evening</option>
            <option value="night">Night</option>
          </select>
        </div>
      </div>

      <HallMap
        seats={seats}
        selectedSeatId={selectedSeatId}
        onSelectSeat={(seat) => {
          setStatusMessage(null);
          setSelectedSeatId((prev) => (prev === seat.id ? null : seat.id));
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="text-sm text-slate-700">
          {selectedSeat ? (
            <span>
              Selected Seat: <strong className="text-slate-900">{selectedSeat.seat_number}</strong>{" "}
              ({selectedSeat.section} • {selectedSeat.seat_type.replace("_", " ")})
            </span>
          ) : (
            <span>No seat selected yet. Click any open cubicle above.</span>
          )}
        </div>

        <button
          type="button"
          disabled={!selectedSeat || isPending}
          onClick={handleConfirmBooking}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? "Reserving..." : "Confirm Seat Reservation"}
        </button>
      </div>

      {statusMessage && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm font-medium ${
            statusMessage.type === "success"
              ? "border-emerald-300 bg-emerald-50 text-emerald-900"
              : "border-rose-300 bg-rose-50 text-rose-900"
          }`}
        >
          {statusMessage.text}
        </div>
      )}
    </div>
  );
}
