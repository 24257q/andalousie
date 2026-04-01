import { getLocale, getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { endOfLocalDay, startOfLocalDay } from "@/lib/dates";

export const dynamic = "force-dynamic";

function BarChart({
  title,
  points,
  noData,
  formatMoney,
}: {
  title: string;
  points: { label: string; value: number }[];
  noData: string;
  formatMoney: (n: number) => string;
}) {
  const max = Math.max(1, ...points.map((p) => p.value));
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="text-base font-semibold text-black">{title}</div>
      <div className="mt-4 space-y-2">
        {points.map((p) => (
          <div key={p.label} className="grid grid-cols-[90px_1fr_90px] items-center gap-3">
            <div className="text-xs text-zinc-500">{p.label}</div>
            <div className="h-3 overflow-hidden rounded-full bg-zinc-100">
              <div
                className="h-full rounded-full bg-amber-500"
                style={{ width: `${Math.round((p.value / max) * 100)}%` }}
              />
            </div>
            <div className="text-left text-xs font-semibold text-black">{formatMoney(p.value)}</div>
          </div>
        ))}
        {points.length === 0 ? <div className="text-sm text-zinc-500">{noData}</div> : null}
      </div>
    </div>
  );
}

export default async function AnalyticsPage() {
  const locale = await getLocale();
  const t = await getTranslations("Analytics");
  const tc = await getTranslations("Common");

  const nf = (n: number) =>
    `${new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "ar", { maximumFractionDigits: 0 }).format(n)} ${tc("currency")}`;

  const now = new Date();
  const start30 = startOfLocalDay(new Date(now.getTime() - 29 * 24 * 60 * 60 * 1000));
  const endTomorrow = endOfLocalDay(now);

  const [salesLast30, groupedByPerfume] = await Promise.all([
    prisma.sale.findMany({
      where: { createdAt: { gte: start30, lt: endTomorrow } },
      select: { createdAt: true, profit: true, totalPrice: true },
    }),
    prisma.sale.groupBy({
      by: ["perfumeId"],
      _sum: { quantity: true, profit: true, totalPrice: true },
    }),
  ]);

  const byDay = new Map<string, number>();
  for (const s of salesLast30) {
    const d = startOfLocalDay(s.createdAt);
    const key = d.toISOString().slice(0, 10);
    byDay.set(key, (byDay.get(key) ?? 0) + (s.profit ?? 0));
  }
  const dailyPoints = Array.from(byDay.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-14)
    .map(([iso, value]) => ({
      label: iso.slice(5),
      value,
    }));

  const byMonth = new Map<string, number>();
  for (const s of salesLast30) {
    const m = `${s.createdAt.getFullYear()}-${String(s.createdAt.getMonth() + 1).padStart(2, "0")}`;
    byMonth.set(m, (byMonth.get(m) ?? 0) + (s.profit ?? 0));
  }
  const monthlyPoints = Array.from(byMonth.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-6)
    .map(([m, value]) => ({ label: m, value }));

  const perfumeIds = groupedByPerfume.map((g) => g.perfumeId);
  const perfumes = await prisma.perfume.findMany({
    where: { id: { in: perfumeIds } },
    select: { id: true, code: true },
  });
  const codeById = new Map(perfumes.map((p) => [p.id, p.code]));

  const sortedByQty = [...groupedByPerfume]
    .map((g) => ({
      perfumeId: g.perfumeId,
      code: codeById.get(g.perfumeId) ?? `#${g.perfumeId}`,
      qty: g._sum.quantity ?? 0,
      profit: g._sum.profit ?? 0,
    }))
    .sort((a, b) => b.qty - a.qty);

  const mostSold = sortedByQty[0];
  const leastSold = [...sortedByQty].sort((a, b) => a.qty - b.qty)[0];

  const profitPerPerfumeTop = [...sortedByQty].sort((a, b) => b.profit - a.profit).slice(0, 10);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
        <h1 className="text-lg font-semibold text-black">{t("title")}</h1>
        <div className="mt-1 text-sm text-zinc-600">{t("subtitle")}</div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="text-sm text-zinc-600">{t("mostSold")}</div>
          <div className="mt-1 text-xl font-semibold text-black">{mostSold ? mostSold.code : "—"}</div>
          <div className="mt-1 text-sm text-zinc-700">
            {mostSold ? `${t("qty")}: ${mostSold.qty}` : ""}
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="text-sm text-zinc-600">{t("leastSold")}</div>
          <div className="mt-1 text-xl font-semibold text-black">{leastSold ? leastSold.code : "—"}</div>
          <div className="mt-1 text-sm text-zinc-700">
            {leastSold ? `${t("qty")}: ${leastSold.qty}` : ""}
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="text-sm text-zinc-600">{t("topProfit")}</div>
          <div className="mt-1 text-xl font-semibold text-black">{profitPerPerfumeTop[0]?.code ?? "—"}</div>
          <div className="mt-1 text-sm text-zinc-700">
            {profitPerPerfumeTop[0] ? `${t("profit")}: ${nf(profitPerPerfumeTop[0].profit)}` : ""}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <BarChart title={t("chartDaily")} points={dailyPoints} noData={t("noData")} formatMoney={nf} />
        <BarChart title={t("chartMonthly")} points={monthlyPoints} noData={t("noData")} formatMoney={nf} />
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <div className="px-4 py-3 text-base font-semibold text-black">{t("tableTopProfit")}</div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-zinc-50 text-zinc-700">
              <tr>
                <th className="px-4 py-3 text-start font-medium">{t("colCode")}</th>
                <th className="px-4 py-3 text-start font-medium">{t("colQtySold")}</th>
                <th className="px-4 py-3 text-start font-medium">{t("colProfit")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {profitPerPerfumeTop.map((p) => (
                <tr key={p.perfumeId}>
                  <td className="px-4 py-3 font-semibold text-black">{p.code}</td>
                  <td className="px-4 py-3">{p.qty}</td>
                  <td className="px-4 py-3">{nf(p.profit)}</td>
                </tr>
              ))}
              {profitPerPerfumeTop.length === 0 ? (
                <tr>
                  <td className="px-4 py-10 text-center text-zinc-500" colSpan={3}>
                    {t("emptySales")}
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
