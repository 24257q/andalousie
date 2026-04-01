"use client";

import { useActionState } from "react";
import type { ActionResult } from "@/lib/action-result";

type Props = {
  initial: { rentMonthly: number; electricityMonthly: number; whatsappPhone: string };
  idleResult: ActionResult;
  saveLabel: string;
  rentLabel: string;
  electricityLabel: string;
  whatsappLabel: string;
  action: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
};

export function SettingsForm({
  initial,
  idleResult,
  saveLabel,
  rentLabel,
  electricityLabel,
  whatsappLabel,
  action,
}: Props) {
  const [state, formAction, pending] = useActionState(action, idleResult);

  return (
    <form action={formAction} className="max-w-xl space-y-4 rounded-2xl border border-amber-600/30 bg-white p-6 shadow-sm">
      <label className="block space-y-1">
        <span className="text-sm font-medium text-zinc-800">{rentLabel}</span>
        <input
          name="rentMonthly"
          type="number"
          min={0}
          required
          defaultValue={initial.rentMonthly}
          className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-amber-500"
        />
      </label>
      <label className="block space-y-1">
        <span className="text-sm font-medium text-zinc-800">{electricityLabel}</span>
        <input
          name="electricityMonthly"
          type="number"
          min={0}
          required
          defaultValue={initial.electricityMonthly}
          className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-amber-500"
        />
      </label>
      <label className="block space-y-1">
        <span className="text-sm font-medium text-zinc-800">{whatsappLabel}</span>
        <input
          name="whatsappPhone"
          type="text"
          defaultValue={initial.whatsappPhone}
          placeholder="+222..."
          className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-amber-500"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-amber-500 px-6 py-2.5 text-sm font-semibold text-black shadow hover:bg-amber-400 disabled:opacity-60"
      >
        {saveLabel}
      </button>
      {state.message ? (
        <p
          className={[
            "text-sm",
            state.ok ? "text-emerald-700" : "text-red-700",
          ].join(" ")}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
