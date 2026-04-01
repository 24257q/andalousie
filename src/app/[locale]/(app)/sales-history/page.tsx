import { getLocale, getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function SalesHistoryPage() {
  const locale = await getLocale();
  const t = await getTranslations("SalesHistory");
  const tc = await getTranslations("Common");

  const nf = (n: number) =>
    `${new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "ar", { maximumFractionDigits: 0 }).format(n)} ${tc("currency")}`;

  const sales = await prisma.sale.findMany({
    orderBy: [{ createdAt: "desc" }],
    include: {
      perfume: {
        select: { code: true, name: true, costPrice: true },
      },
    },
  });

  const dateLocale = locale === "fr" ? "fr-FR" : "ar";

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
        <h1 className="text-lg font-semibold text-black">{t("title")}</h1>
        <div className="mt-1 text-sm text-zinc-600">{t("subtitle")}</div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-zinc-50 text-zinc-700">
              <tr>
                <th className="px-4 py-3 text-start font-medium">{t("colCode")}</th>
                <th className="px-4 py-3 text-start font-medium">{t("colName")}</th>
                <th className="px-4 py-3 text-start font-medium">{t("colQty")}</th>
                <th className="px-4 py-3 text-start font-medium">{t("colCost")}</th>
                <th className="px-4 py-3 text-start font-medium">{t("colSell")}</th>
                <th className="px-4 py-3 text-start font-medium">{t("colTotal")}</th>
                <th className="px-4 py-3 text-start font-medium">{t("colProfit")}</th>
                <th className="px-4 py-3 text-start font-medium">{t("colDate")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {sales.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-semibold text-black">{s.perfume.code}</td>
                  <td className="px-4 py-3">{s.perfume.name ?? "—"}</td>
                  <td className="px-4 py-3">{s.quantity}</td>
                  <td className="px-4 py-3">{nf(s.perfume.costPrice)}</td>
                  <td className="px-4 py-3">{nf(s.sellingPrice)}</td>
                  <td className="px-4 py-3">{nf(s.totalPrice)}</td>
                  <td className="px-4 py-3">{nf(s.profit)}</td>
                  <td className="px-4 py-3 text-zinc-600">{s.createdAt.toLocaleString(dateLocale)}</td>
                </tr>
              ))}
              {sales.length === 0 ? (
                <tr>
                  <td className="px-4 py-10 text-center text-zinc-500" colSpan={8}>
                    {t("empty")}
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
