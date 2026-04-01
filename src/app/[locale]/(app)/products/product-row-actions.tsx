"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { addStockAction, updatePerfumeDetailsAction } from "@/app/_actions/inventory";
import { idleResult } from "@/lib/action-result";

type Props = {
  perfume: {
    id: number;
    name: string | null;
    quantity: number;
    costPrice: number;
    defaultSellingPrice: number;
    descriptionAr: string | null;
    descriptionFr: string | null;
  };
};

export function ProductRowActions({ perfume }: Props) {
  const t = useTranslations("Products");
  const tc = useTranslations("Common");

  const [updateState, updateAction, updatePending] = useActionState(updatePerfumeDetailsAction, idleResult);
  const [stockState, stockAction, stockPending] = useActionState(addStockAction, idleResult);
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-2">
      <form action={updateAction} className="grid grid-cols-1 gap-2 lg:grid-cols-2">
        <input type="hidden" name="perfumeId" value={perfume.id} />
        <input
          name="name"
          placeholder={t("name")}
          defaultValue={perfume.name ?? ""}
          className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm text-black outline-none focus:border-amber-500"
        />
        <div className="grid grid-cols-3 gap-2">
          <input
            name="quantity"
            type="number"
            min={0}
            defaultValue={perfume.quantity}
            className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm text-black outline-none focus:border-amber-500"
          />
          <input
            name="costPrice"
            type="number"
            min={0}
            defaultValue={perfume.costPrice}
            className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm text-black outline-none focus:border-amber-500"
          />
          <input
            name="defaultSellingPrice"
            type="number"
            min={1}
            defaultValue={perfume.defaultSellingPrice}
            className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm text-black outline-none focus:border-amber-500"
          />
        </div>
        <textarea
          name="descriptionAr"
          rows={2}
          placeholder={t("descAr")}
          defaultValue={perfume.descriptionAr ?? ""}
          className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-black outline-none focus:border-amber-500 lg:col-span-2"
        />
        <textarea
          name="descriptionFr"
          rows={2}
          placeholder={t("descFr")}
          defaultValue={perfume.descriptionFr ?? ""}
          className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-black outline-none focus:border-amber-500 lg:col-span-2"
        />
        <div className="flex justify-end lg:col-span-2">
          <button
            type="submit"
            disabled={updatePending}
            className="h-10 rounded-xl border border-amber-600 bg-amber-50 px-4 text-sm font-semibold text-black hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {tc("save")}
          </button>
        </div>
      </form>

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="h-10 rounded-xl bg-zinc-950 px-3 text-sm font-semibold text-amber-200 hover:bg-zinc-900"
      >
        {t("addQty")}
      </button>

      {updateState.message ? (
        <div
          className={[
            "rounded-lg border px-2 py-1 text-xs",
            updateState.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-800",
          ].join(" ")}
        >
          {updateState.message}
        </div>
      ) : null}
      {stockState.message ? (
        <div
          className={[
            "rounded-lg border px-2 py-1 text-xs",
            stockState.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-800",
          ].join(" ")}
        >
          {stockState.message}
        </div>
      ) : null}

      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-amber-500/50 bg-white p-4 text-zinc-900 shadow-2xl">
            <div className="mb-3 text-base font-semibold text-black">{t("modalTitle")}</div>
            <form action={stockAction} className="space-y-3">
              <input type="hidden" name="perfumeId" value={perfume.id} />
              <input
                name="amount"
                type="number"
                min={1}
                required
                placeholder={t("placeholderQty")}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-black outline-none focus:border-amber-500"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                >
                  {tc("cancel")}
                </button>
                <button
                  type="submit"
                  disabled={stockPending}
                  className="rounded-lg bg-amber-500 px-3 py-2 text-sm font-semibold text-black disabled:opacity-60"
                >
                  {tc("save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
