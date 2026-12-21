"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type ShiftType = "morning" | "evening" | "night" | "full_day";

type MembershipInput =
  | string
  | {
      plan_name: string;
      shift: string;
      fee_amount?: number;
      durationDays?: number;
    };

const SHIFT_CONFLICTS: Record<ShiftType, ShiftType[]> = {
  full_day: ["full_day", "morning", "evening", "night"],
  morning: ["full_day", "morning"],
  evening: ["full_day", "evening"],
  night: ["full_day", "night"],
};

function normalizeShift(shift: string): ShiftType {
  if (shift === "morning" || shift === "evening" || shift === "night" || shift === "full_day") {
    return shift;
  }
  return "full_day";
}

export async function reserveSeatAction(seatId: string, shift: ShiftType) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, message: "Please sign in to reserve a seat." };
  }

  const { data: seat, error: seatError } = await supabase
    .from("seats")
    .select("id, seat_number, status")
    .eq("id", seatId)
    .single();

  if (seatError || !seat) {
    return { ok: false, message: "Seat not found." };
  }

  if (seat.status === "maintenance") {
    return { ok: false, message: `Seat ${seat.seat_number} is currently under maintenance.` };
  }

  if (seat.status === "occupied" && shift === "full_day") {
    return { ok: false, message: `Seat ${seat.seat_number} is already occupied.` };
  }

  const overlappingShifts = SHIFT_CONFLICTS[shift];

  const { data: existingReservations, error: conflictError } = await supabase
    .from("seat_reservations")
    .select("id, user_id, shift")
    .eq("seat_id", seatId)
    .in("shift", overlappingShifts);

  if (conflictError) {
    return { ok: false, message: conflictError.message };
  }

  if (existingReservations && existingReservations.length > 0) {
    const conflict = existingReservations[0];
    const label = conflict.shift.replace("_", " ");
    return {
      ok: false,
      message: `Seat ${seat.seat_number} already has an active ${label} reservation.`,
    };
  }

  const { error: insertError } = await supabase.from("seat_reservations").insert({
    seat_id: seatId,
    user_id: user.id,
    shift,
  });

  if (insertError) {
    return { ok: false, message: insertError.message };
  }

  const { error: updateError } = await supabase
    .from("seats")
    .update({ status: "occupied" })
    .eq("id", seatId);

  if (updateError) {
    return { ok: false, message: updateError.message };
  }

  revalidatePath("/dashboard");
  revalidatePath("/admin");

  return { ok: true, message: `Seat ${seat.seat_number} reserved for ${shift.replace("_", " ")}.` };
}

export async function releaseSeatReservationAction(reservationId: string, seatId?: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, message: "Please sign in to release a seat." };
  }

  const { data: reservation, error: fetchError } = await supabase
    .from("seat_reservations")
    .select("id, seat_id, user_id")
    .eq("id", reservationId)
    .single();

  if (fetchError || !reservation) {
    return { ok: false, message: "Reservation not found." };
  }

  if (reservation.user_id !== user.id) {
    return { ok: false, message: "You can only release your own reservation." };
  }

  const targetSeatId = reservation.seat_id ?? seatId;

  const { error: deleteError } = await supabase
    .from("seat_reservations")
    .delete()
    .eq("id", reservationId)
    .eq("user_id", user.id);

  if (deleteError) {
    return { ok: false, message: deleteError.message };
  }

  if (targetSeatId) {
    const { count, error: countError } = await supabase
      .from("seat_reservations")
      .select("id", { count: "exact", head: true })
      .eq("seat_id", targetSeatId);

    if (!countError && (count ?? 0) === 0) {
      await supabase
        .from("seats")
        .update({ status: "available" })
        .eq("id", targetSeatId)
        .neq("status", "maintenance");
    }
  }

  revalidatePath("/dashboard");
  revalidatePath("/admin");

  return { ok: true, message: "Seat released." };
}

export async function upsertMembershipAction(plan: MembershipInput, shiftArg?: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, message: "Please sign in to update your membership." };
  }

  const isObject = typeof plan === "object" && plan !== null;
  const planName = isObject ? plan.plan_name : plan;
  const shift = normalizeShift(isObject ? plan.shift : shiftArg ?? "full_day");
  const durationDays = isObject && plan.durationDays ? plan.durationDays : 30;

  const now = new Date();
  const expiresAt = new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000);

  const payload: Record<string, unknown> = {
    user_id: user.id,
    plan: planName,
    shift,
    status: "active",
    starts_at: now.toISOString(),
    expires_at: expiresAt.toISOString(),
  };

  if (isObject && typeof plan.fee_amount === "number") {
    payload.fee_amount = plan.fee_amount;
  }

  const { error } = await supabase
    .from("memberships")
    .upsert(payload, { onConflict: "user_id" });

  if (error) {
    return { ok: false, message: error.message };
  }

  revalidatePath("/dashboard");
  revalidatePath("/admin");

  return { ok: true, message: "Membership updated." };
}
