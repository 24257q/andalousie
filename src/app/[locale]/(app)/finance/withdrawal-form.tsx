"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { createWithdrawalAction } from "@/app/_actions/finance";
import { idleResult } from "@/lib/action-result";

export function WithdrawalForm() {
  const t = useTranslations("Finance");
  const [state, action, pending] = useActionState(createWithdrawalAction, idleResult);

  return (
    <form action={action} className="mt-3 space-y-3">
      {state.message ? (
        <div
          className={[
            "rounded-xl border px-3 py-2 text-sm",
            state.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-800",
          ].join(" ")}
        >
          {state.message}
        </div>
      ) : null}
      <label className="block space-y-1">
        <div className="text-sm font-medium text-zinc-800">{t("amount")}</div>
        <input
          name="amount"
          type="number"
          min={1}
          className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-black outline-none focus:border-amber-500"
          required
        />
      </label>
      <label className="block space-y-1">
        <div className="text-sm font-medium text-zinc-800">{t("reason")}</div>
        <input
          name="note"
          type="text"
          className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-black outline-none focus:border-amber-500"
          placeholder={t("reasonPlaceholder")}
        />
      </label>
      <button
        disabled={pending}
        className="h-11 w-full rounded-xl bg-zinc-950 px-4 text-sm font-semibold text-amber-200 hover:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? t("submitting") : t("submit")}
      </button>
    </form>
  );
}
