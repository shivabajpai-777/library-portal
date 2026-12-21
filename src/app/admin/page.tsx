import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { AdminSeatManager, type AdminSeat } from "@/components/AdminSeatManager";

async function AdminContent() {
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

  if (!profile || profile.role !== "admin") {
    redirect("/dashboard");
  }

  const { data: seats } = await supabase
    .from("seats")
    .select("id, seat_number, section, row_index, col_index, seat_type, status")
    .order("seat_number", { ascending: true });

  return <AdminSeatManager initialSeats={(seats as AdminSeat[]) ?? []} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-black p-6 text-sm text-neutral-300">
          Loading Admin Control Center...
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
