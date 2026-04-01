import Image from "next/image";
import { getTranslations, getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ReportsChart } from "@/components/reports-chart";
import { getYearReportData } from "@/lib/reports";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams?: Promise<{ year?: string }>;
}) {
  const sp = (await searchParams) ?? {};
  const year = Number(sp.year) || new Date().getFullYear();
  const locale = await getLocale();
  const t = await getTranslations("Reports");
  const tc = await getTranslations("Common");

  const report = await getYearReportData(year);

  const money = (v: number) =>
    `${new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "ar", { maximumFractionDigits: 0 }).format(v)} ${tc("currency")}`;

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-amber-600/40 bg-zinc-950 p-5 text-amber-100 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Image
              src="/andalusi-logo.png"
              alt="Dar Al-Andalusi logo"
              width={56}
              height={56}
              className="rounded-full border border-amber-500/70 bg-white object-cover"
            />
            <div>
              <h1 className="text-2xl font-semibold text-amber-50">{t("title")}</h1>
              <p className="mt-1 text-sm text-amber-200/80">{t("subtitle")}</p>
              <p className="mt-2 text-xs text-amber-300/90">{tc("brand")}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/admin/reports?year=${year}`}
              locale="ar"
              className="rounded-lg border border-amber-500 px-3 py-1 text-sm text-amber-100 hover:bg-amber-500/10"
            >
              العربية
            </Link>
            <Link
              href={`/admin/reports?year=${year}`}
              locale="fr"
              className="rounded-lg border border-amber-500 px-3 py-1 text-sm text-amber-100 hover:bg-amber-500/10"
            >
              Français
            </Link>
            <a
              href={`/api/export/reports/pdf?year=${year}`}
              className="rounded-lg bg-amber-400 px-3 py-1 text-sm font-semibold text-black"
            >
              {t("exportPdf")}
            </a>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Card label={t("totalSales")} value={String(report.totals.salesCount)} />
        <Card label={t("totalIncome")} value={money(report.totals.income)} />
        <Card label={t("totalWithdrawals")} value={money(report.totals.withdrawals)} />
        <Card label={t("totalExpenses")} value={money(report.totals.expenses)} />
        <Card label={t("net")} value={money(report.totals.net)} />
      </section>

      <ReportsChart data={report.monthly} />

      <section className="overflow-hidden rounded-2xl border border-amber-600/40 bg-zinc-950 text-amber-50">
        <div className="px-4 py-3 text-base font-semibold text-amber-100">{t("monthlyDetail")}</div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-amber-500/10 text-amber-200">
              <tr>
                <th className="px-4 py-2 text-start">{t("monthCol")}</th>
                <th className="px-4 py-2 text-start">{t("colSales")}</th>
                <th className="px-4 py-2 text-start">{t("colIncome")}</th>
                <th className="px-4 py-2 text-start">{t("colWithdrawals")}</th>
                <th className="px-4 py-2 text-start">{t("colExpenses")}</th>
                <th className="px-4 py-2 text-start">{t("colNet")}</th>
              </tr>
            </thead>
            <tbody>
              {report.monthly.map((m) => (
                <tr key={m.month} className="border-t border-amber-800/40">
                  <td className="px-4 py-2">{m.month}</td>
                  <td className="px-4 py-2">{m.salesCount}</td>
                  <td className="px-4 py-2">{money(m.income)}</td>
                  <td className="px-4 py-2">{money(m.withdrawals)}</td>
                  <td className="px-4 py-2">{money(m.expenses)}</td>
                  <td className="px-4 py-2">{money(m.net)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-amber-600/40 bg-zinc-950 text-amber-50">
        <div className="px-4 py-3 text-base font-semibold text-amber-100">{t("stock")}</div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-amber-500/10 text-amber-200">
              <tr>
                <th className="px-4 py-2 text-start">{t("codeCol")}</th>
                <th className="px-4 py-2 text-start">{t("nameCol")}</th>
                <th className="px-4 py-2 text-start">{t("stockCol")}</th>
                <th className="px-4 py-2 text-start">{t("costCol")}</th>
                <th className="px-4 py-2 text-start">{t("defaultPriceCol")}</th>
              </tr>
            </thead>
            <tbody>
              {report.stock.map((p) => (
                <tr key={p.id} className="border-t border-amber-800/40">
                  <td className="px-4 py-2">{p.code}</td>
                  <td className="px-4 py-2">{p.name ?? "-"}</td>
                  <td className="px-4 py-2">{p.quantity}</td>
                  <td className="px-4 py-2">{money(p.costPrice)}</td>
                  <td className="px-4 py-2">{money(p.defaultSellingPrice)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-amber-600/40 bg-zinc-950 p-4 text-amber-50 shadow-sm">
      <div className="text-xs text-amber-200/90">{label}</div>
      <div className="mt-1 text-lg font-semibold">{value}</div>
    </div>
  );
}
