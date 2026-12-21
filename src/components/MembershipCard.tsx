"use client";

import { useState, useTransition } from "react";

export type MembershipRecord = {
  id: string;
  plan_name?: string | null;
  shift?: string | null;
  status?: string | null;
  fee_amount?: number | null;
  start_date?: string | null;
  end_date?: string | null;
};

const PLANS = [
  {
    code: "monthly_full_day",
    label: "Monthly Full-Day Pass",
    shift: "full_day",
    fee: 1500,
    durationDays: 30,
  },
  {
    code: "monthly_day_shift",
    label: "Monthly Morning / Evening Pass",
    shift: "morning",
    fee: 1000,
    durationDays: 30,
  },
  {
    code: "monthly_night_shift",
    label: "Monthly Night Shift Pass",
    shift: "night",
    fee: 900,
    durationDays: 30,
  },
];

export function MembershipCard({
  initialMembership,
  onActivatePlan,
}: {
  initialMembership: MembershipRecord | null;
  onActivatePlan?: (plan: {
    plan_name: string;
    shift: string;
    fee_amount: number;
    durationDays: number;
  }) => Promise<{ ok: boolean; message: string }>;
}) {
  const [membership, setMembership] = useState<MembershipRecord | null>(
    initialMembership
  );
  const [selectedPlanCode, setSelectedPlanCode] = useState<string>(
    PLANS[0].code
  );
  const [statusMsg, setStatusMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const chosenPlan = PLANS.find((p) => p.code === selectedPlanCode) ?? PLANS[0];

  function handleActivate() {
    setStatusMsg(null);
    startTransition(async () => {
      if (onActivatePlan) {
        const res = await onActivatePlan({
          plan_name: chosenPlan.label,
          shift: chosenPlan.shift,
          fee_amount: chosenPlan.fee,
          durationDays: chosenPlan.durationDays,
        });
        if (res.ok) {
          setMembership({
            id: membership?.id ?? "active-pass",
            plan_name: chosenPlan.label,
            shift: chosenPlan.shift,
            status: "active",
            fee_amount: chosenPlan.fee,
          });
          setStatusMsg({ type: "success", text: res.message });
        } else {
          setStatusMsg({ type: "error", text: res.message });
        }
      } else {
        setMembership({
          id: membership?.id ?? "preview-pass",
          plan_name: chosenPlan.label,
          shift: chosenPlan.shift,
          status: "active",
          fee_amount: chosenPlan.fee,
        });
        setStatusMsg({
          type: "success",
          text: `Selected ${chosenPlan.label} (₹${chosenPlan.fee}).`,
        });
      }
    });
  }

  return (
    <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4 text-white">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-200">
            Study Hall Membership & Admission Fee
          </h3>
          <p className="text-xs text-neutral-400">
            Track your active pass status and monthly admission fee plan.
          </p>
        </div>

        {membership?.status && (
          <span className="rounded-full border border-emerald-700 bg-emerald-950/70 px-2.5 py-0.5 text-[11px] font-bold uppercase text-emerald-300">
            {membership.status}
          </span>
        )}
      </div>

      {membership ? (
        <div className="mb-4 grid grid-cols-1 gap-3 rounded-lg border border-neutral-800 bg-neutral-900 p-3 text-xs sm:grid-cols-3">
          <div>
            <div className="text-neutral-400">Current Plan</div>
            <div className="mt-0.5 font-bold text-white">
              {membership.plan_name ?? "Standard Study Pass"}
            </div>
          </div>
          <div>
            <div className="text-neutral-400">Shift</div>
            <div className="mt-0.5 font-semibold text-neutral-200">
              {(membership.shift ?? "full_day").replace("_", " ")}
            </div>
          </div>
          <div>
            <div className="text-neutral-400">Monthly Fee</div>
            <div className="mt-0.5 font-bold text-emerald-300">
              {typeof membership.fee_amount === "number"
                ? `₹${membership.fee_amount}`
                : "Active"}
            </div>
          </div>
        </div>
      ) : (
        <p className="mb-4 text-xs text-neutral-400">
          No active membership record found yet. Choose a monthly admission plan below to get started.
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          aria-label="Membership plan"
          value={selectedPlanCode}
          onChange={(e) => setSelectedPlanCode(e.target.value)}
          className="rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-xs font-medium text-white"
        >
          {PLANS.map((plan) => (
            <option key={plan.code} value={plan.code}>
              {plan.label} — ₹{plan.fee}/mo
            </option>
          ))}
        </select>

        <button
          type="button"
          disabled={isPending}
          onClick={handleActivate}
          className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-700 disabled:opacity-50"
        >
          {isPending ? "Saving Plan..." : "Save / Renew Membership"}
        </button>
      </div>

      {statusMsg && (
        <div
          className={`mt-3 rounded-lg border px-3 py-2 text-xs font-medium ${
            statusMsg.type === "success"
              ? "border-emerald-700 bg-emerald-950/60 text-emerald-200"
              : "border-red-700 bg-red-950/60 text-red-200"
          }`}
        >
          {statusMsg.text}
        </div>
      )}
    </div>
  );
}
