import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { TransactionType } from "@/generated/prisma/enums";
import { WithdrawalForm } from "./withdrawal-form";

export const dynamic = "force-dynamic";

export default async function FinancePage() {
  const locale = await getLocale();
  const t = await getTranslations("Finance");
  const tc = await getTranslations("Common");

  const nf = (n: number) =>
    new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "ar", { maximumFractionDigits: 0 }).format(n);

  const [cashBox, transactions] = await Promise.all([
    prisma.cashBox.findFirst({ orderBy: { id: "asc" } }),
    prisma.transaction.findMany({
      orderBy: [{ createdAt: "desc" }],
      take: 50,
      select: { id: true, type: true, amount: true, note: true, createdAt: true },
    }),
  ]);

  const dateLocale = locale === "fr" ? "fr-FR" : "ar";

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <h1 className="text-lg font-semibold text-black">{t("title")}</h1>
          <div className="mt-1 text-sm text-zinc-600">{t("subtitle")}</div>

          <div className="mt-4 rounded-2xl bg-zinc-50 p-4">
            <div className="text-sm text-zinc-600">{t("balance")}</div>
            <div className="mt-1 text-2xl font-semibold text-black">
              {nf(cashBox?.balance ?? 0)} {tc("currency")}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <h2 className="text-base font-semibold text-black">{t("withdraw")}</h2>
          <WithdrawalForm />
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
        <h2 className="text-base font-semibold text-black">{t("export")}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link
            href="/api/export/sales?format=csv"
            className="rounded-xl border border-zinc-200 px-3 py-2 text-sm font-medium text-black hover:bg-zinc-50"
          >
            {t("exportSalesCsv")}
          </Link>
          <Link
            href="/api/export/sales?format=json"
            className="rounded-xl border border-zinc-200 px-3 py-2 text-sm font-medium text-black hover:bg-zinc-50"
          >
            {t("exportSalesJson")}
          </Link>
          <Link
            href="/api/export/transactions?format=csv"
            className="rounded-xl border border-zinc-200 px-3 py-2 text-sm font-medium text-black hover:bg-zinc-50"
          >
            {t("exportTxCsv")}
          </Link>
          <Link
            href="/api/export/transactions?format=json"
            className="rounded-xl border border-zinc-200 px-3 py-2 text-sm font-medium text-black hover:bg-zinc-50"
          >
            {t("exportTxJson")}
          </Link>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <div className="px-4 py-3 text-base font-semibold text-black">{t("transactions")}</div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-zinc-50 text-zinc-700">
              <tr>
                <th className="px-4 py-3 text-start font-medium">{t("colType")}</th>
                <th className="px-4 py-3 text-start font-medium">{t("colAmount")}</th>
                <th className="px-4 py-3 text-start font-medium">{t("colNote")}</th>
                <th className="px-4 py-3 text-start font-medium">{t("colDate")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {transactions.map((tx) => {
                const isSale = tx.type === TransactionType.SALE;
                return (
                  <tr key={tx.id}>
                    <td className="px-4 py-3 font-semibold text-black">
                      {isSale ? t("typeSale") : t("typeWithdrawal")}
                    </td>
                    <td className="px-4 py-3">
                      <span className={isSale ? "text-emerald-700" : "text-red-700"}>
                        {isSale ? "+" : "-"}
                        {nf(tx.amount)} {tc("currency")}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-600">{tx.note ?? "—"}</td>
                    <td className="px-4 py-3 text-zinc-600">{tx.createdAt.toLocaleString(dateLocale)}</td>
                  </tr>
                );
              })}
              {transactions.length === 0 ? (
                <tr>
                  <td className="px-4 py-10 text-center text-zinc-500" colSpan={4}>
                    {t("noTransactions")}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
