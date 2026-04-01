import { getLocale, getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { endOfLocalDay, startOfLocalDay } from "@/lib/dates";
import { TransactionType } from "@/generated/prisma/enums";

export const dynamic = "force-dynamic";

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="text-sm text-zinc-600">{label}</div>
      <div className="mt-2 text-2xl font-semibold tracking-tight text-black">{value}</div>
      {hint ? <div className="mt-1 text-xs text-zinc-500">{hint}</div> : null}
    </div>
  );
}

export default async function DashboardPage() {
  const locale = await getLocale();
  const t = await getTranslations("Dashboard");
  const tc = await getTranslations("Common");

  const nf = (n: number) =>
    new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "ar", { maximumFractionDigits: 0 }).format(n);

  const cashBox = await prisma.cashBox.findFirst({ orderBy: { id: "asc" } });
  const balance = cashBox?.balance ?? 0;

  const todayStart = startOfLocalDay();
  const todayEnd = endOfLocalDay();

  const [salesAgg, salesCount, withdrawalsAgg, lowStock] = await Promise.all([
    prisma.sale.aggregate({
      where: { createdAt: { gte: todayStart, lt: todayEnd } },
      _sum: { totalPrice: true, profit: true },
    }),
    prisma.sale.count({ where: { createdAt: { gte: todayStart, lt: todayEnd } } }),
    prisma.transaction.aggregate({
      where: {
        type: TransactionType.WITHDRAWAL,
        createdAt: { gte: todayStart, lt: todayEnd },
      },
      _sum: { amount: true },
    }),
    prisma.perfume.findMany({
      where: { quantity: { lt: 5 } },
      orderBy: [{ quantity: "asc" }, { code: "asc" }],
      take: 12,
      select: { id: true, code: true, quantity: true, gender: true },
    }),
  ]);

  const totalSales = salesAgg._sum.totalPrice ?? 0;
  const totalProfit = salesAgg._sum.profit ?? 0;
  const totalWithdrawals = withdrawalsAgg._sum.amount ?? 0;
  const netResult = totalSales - totalWithdrawals;

  const alerts: { title: string; detail?: string; tone: "warn" | "info" }[] = [];
  if (lowStock.length > 0) alerts.push({ title: t("alertLowTitle"), detail: t("alertLowDetail"), tone: "warn" });
  if (salesCount === 0) alerts.push({ title: t("alertNoSalesTitle"), detail: t("alertNoSalesDetail"), tone: "info" });

  const dateStr = new Date().toLocaleDateString(locale === "fr" ? "fr-FR" : "ar");

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={t("cashBalance")}
          value={`${nf(balance)} ${tc("currency")}`}
          hint={t("hintCash")}
        />
        <StatCard label={t("todaySales")} value={`${nf(totalSales)} ${tc("currency")}`} />
        <StatCard label={t("todayProfit")} value={`${nf(totalProfit)} ${tc("currency")}`} />
        <StatCard label={t("netToday")} value={`${nf(netResult)} ${tc("currency")}`} hint={t("hintNet")} />
      </div>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-black">{t("alertsTitle")}</h2>
            <div className="text-xs text-zinc-500">{dateStr}</div>
          </div>
          <div className="mt-3 space-y-2">
            {alerts.length === 0 ? (
              <div className="text-sm text-zinc-600">{t("noAlerts")}</div>
            ) : (
              alerts.map((a, idx) => (
                <div
                  key={idx}
                  className={[
                    "rounded-xl border p-3 text-sm",
                    a.tone === "warn"
                      ? "border-red-200 bg-red-50 text-red-900"
                      : "border-zinc-200 bg-zinc-50 text-zinc-800",
                  ].join(" ")}
                >
                  <div className="font-medium">{a.title}</div>
                  {a.detail ? <div className="mt-1 text-xs opacity-80">{a.detail}</div> : null}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <h2 className="text-base font-semibold text-black">{t("summaryTitle")}</h2>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-zinc-50 p-3">
              <div className="text-xs text-zinc-600">{t("salesCount")}</div>
              <div className="mt-1 text-lg font-semibold text-black">{salesCount}</div>
            </div>
            <div className="rounded-xl bg-zinc-50 p-3">
              <div className="text-xs text-zinc-600">{t("withdrawalsTotal")}</div>
              <div className="mt-1 text-lg font-semibold text-black">
                {nf(totalWithdrawals)} {tc("currency")}
              </div>
            </div>
          </div>

          {salesCount === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-zinc-200 p-3 text-sm text-zinc-600">
              {t("noSalesToday")}
            </div>
          ) : null}
        </div>
      </section>

      {lowStock.length > 0 ? (
        <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <h2 className="text-base font-semibold text-black">{t("lowStockSection")}</h2>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {lowStock.map((p) => (
              <div key={p.id} className="rounded-xl border border-red-200 bg-red-50 p-3">
                <div className="text-sm font-semibold text-black">{p.code}</div>
                <div className="mt-1 text-xs text-zinc-600">
                  {p.gender === "Male" ? (locale === "fr" ? "Homme" : "رجالي") : locale === "fr" ? "Femme" : "نسائي"}
                </div>
                <div className="mt-2 text-lg font-bold text-red-700">{p.quantity}</div>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
