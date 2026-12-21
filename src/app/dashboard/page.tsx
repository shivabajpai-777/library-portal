import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { SeatBookingSection } from "@/components/SeatBookingSection";
import {
  ActiveReservationsCard,
  type ActiveReservationItem,
} from "@/components/ActiveReservationsCard";
import {
  MembershipCard,
  type MembershipRecord,
} from "@/components/MembershipCard";
import { upsertMembershipAction } from "@/app/dashboard/actions";
import type { HallSeat } from "@/components/HallMap";
import { SignOutButton } from "@/components/SignOutButton";

async function DashboardContent() {
  await connection();
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  const { data: seatsData } = await supabase
    .from("seats")
    .select("id, seat_number, section, row_index, col_index, seat_type, status")
    .order("seat_number", { ascending: true });

  const seats = (seatsData as HallSeat[]) ?? [];
  const seatById = new Map(seats.map((s) => [s.id, s]));

  const { data: reservationsData } = await supabase
    .from("seat_reservations")
    .select("id, seat_id, shift, status, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const activeReservations: ActiveReservationItem[] = (reservationsData ?? []).map(
    (row) => {
      const matchedSeat = seatById.get(row.seat_id);
      return {
        id: row.id,
        seat_id: row.seat_id,
        shift: row.shift,
        status: row.status,
        created_at: row.created_at,
        seat_number: matchedSeat?.seat_number,
        section: matchedSeat?.section,
      };
    }
  );

  const { data: membershipData } = await supabase
    .from("memberships")
    .select("id, plan_name, shift, status, fee_amount, start_date, end_date")
    .eq("user_id", user.id)
    .maybeSingle();

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="border-b border-neutral-800 bg-neutral-950 px-6 py-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              Study Hall Seat Portal
            </h1>
            <p className="text-xs text-neutral-400">{user.email}</p>
          </div>

          <div className="flex items-center gap-3">
            {profile?.role === "admin" && (
              <Link
                href="/admin"
                className="rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-neutral-800"
              >
                Admin Panel
              </Link>
            )}
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 p-6">
        <SeatBookingSection initialSeats={seats} />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ActiveReservationsCard reservations={activeReservations} />
          <MembershipCard
            initialMembership={(membershipData as MembershipRecord | null) ?? null}
            onActivatePlan={upsertMembershipAction}
          />
        </div>
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-black p-6 text-sm text-neutral-300">
          Loading dashboard...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
