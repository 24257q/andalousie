"use client";

import { useActionState, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { createSaleAction } from "@/app/_actions/sales";
import { idleResult } from "@/lib/action-result";

type PerfumeOption = {
  id: number;
  code: string;
  name: string | null;
  gender: "Male" | "Female";
  quantity: number;
  costPrice: number;
  defaultSellingPrice: number;
};

export function SaleForm({ perfumes }: { perfumes: PerfumeOption[] }) {
  const locale = useLocale();
  const t = useTranslations("Sales");
  const tp = useTranslations("Products");
  const tc = useTranslations("Common");

  const nf = (n: number) =>
    new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "ar", { maximumFractionDigits: 0 }).format(n);

  const [state, action, pending] = useActionState(createSaleAction, idleResult);
  const [perfumeId, setPerfumeId] = useState<number>(perfumes[0]?.id ?? 0);
  const [quantity, setQuantity] = useState<number>(1);
  const [sellingPrice, setSellingPrice] = useState<number>(perfumes[0]?.defaultSellingPrice ?? 0);

  const selected = useMemo(() => perfumes.find((p) => p.id === perfumeId), [perfumeId, perfumes]);

  const profit = useMemo(() => {
    if (!selected) return 0;
    if (!Number.isFinite(quantity) || quantity <= 0) return 0;
    if (!Number.isFinite(sellingPrice) || sellingPrice <= 0) return 0;
    return (sellingPrice - selected.costPrice) * quantity;
  }, [quantity, sellingPrice, selected]);

  const total = useMemo(() => {
    if (!Number.isFinite(quantity) || quantity <= 0) return 0;
    if (!Number.isFinite(sellingPrice) || sellingPrice <= 0) return 0;
    return sellingPrice * quantity;
  }, [quantity, sellingPrice]);

  return (
    <form action={action} className="space-y-4">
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
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <label className="space-y-1">
          <div className="text-sm font-medium text-zinc-800">{t("select")}</div>
          <select
            name="perfumeId"
            value={perfumeId}
            onChange={(e) => {
              const nextId = Number(e.target.value);
              setPerfumeId(nextId);
              const nextPerfume = perfumes.find((p) => p.id === nextId);
              if (nextPerfume) setSellingPrice(nextPerfume.defaultSellingPrice);
            }}
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-black outline-none focus:border-amber-500"
          >
            {perfumes.map((p) => (
              <option key={p.id} value={p.id}>
                {p.code}
                {p.name ? ` (${p.name})` : ""} — {p.gender === "Male" ? tp("male") : tp("female")} — {t("stockShort")}:{" "}
                {p.quantity}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1">
          <div className="text-sm font-medium text-zinc-800">{t("qty")}</div>
          <input
            name="quantity"
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-black outline-none focus:border-amber-500"
          />
          {selected ? (
            <div className="text-xs text-zinc-500">
              {t("available")}: {selected.quantity}
            </div>
          ) : null}
        </label>

        <label className="space-y-1">
          <div className="text-sm font-medium text-zinc-800">{t("priceManual")}</div>
          <input
            name="sellingPrice"
            type="number"
            min={1}
            value={sellingPrice}
            onChange={(e) => setSellingPrice(Number(e.target.value))}
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-black outline-none focus:border-amber-500"
          />
          {selected ? (
            <div className="text-xs text-zinc-500">
              {t("costLabel")}: {nf(selected.costPrice)} {tc("currency")} | {t("defaultLabel")}:{" "}
              {nf(selected.defaultSellingPrice)} {tc("currency")}
            </div>
          ) : null}
        </label>

        <label className="space-y-1">
          <div className="text-sm font-medium text-zinc-800">{t("note")}</div>
          <input
            name="note"
            type="text"
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-black outline-none focus:border-amber-500"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="text-sm text-zinc-600">{t("total")}</div>
          <div className="mt-1 text-xl font-semibold text-black">
            {nf(total)} {tc("currency")}
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="text-sm text-zinc-600">{t("profit")}</div>
          <div className="mt-1 text-xl font-semibold text-black">
            {nf(profit)} {tc("currency")}
          </div>
        </div>
        <button
          disabled={pending}
          className="h-full min-h-[72px] rounded-2xl bg-zinc-950 px-6 text-base font-semibold text-amber-200 hover:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? t("submitting") : t("submit")}
        </button>
      </div>
    </form>
  );
}
