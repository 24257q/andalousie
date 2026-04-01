import { getLocale, getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { ProductRowActions } from "./product-row-actions";

export const dynamic = "force-dynamic";

function formatMoney(amount: number, locale: string) {
  return new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "ar", { maximumFractionDigits: 0 }).format(amount);
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams?: Promise<{ code?: string; gender?: string }>;
}) {
  const locale = await getLocale();
  const t = await getTranslations("Products");
  const tc = await getTranslations("Common");

  const sp = (await searchParams) ?? {};
  const codeQuery = (sp.code ?? "").trim().toUpperCase();
  const gender = (sp.gender ?? "").trim();

  const perfumes = await prisma.perfume.findMany({
    where: {
      ...(codeQuery
        ? {
            code: {
              contains: codeQuery,
            },
          }
        : {}),
      ...(gender === "Male" || gender === "Female" ? { gender } : {}),
    },
    orderBy: [{ code: "asc" }],
    select: {
      id: true,
      code: true,
      name: true,
      gender: true,
      quantity: true,
      costPrice: true,
      defaultSellingPrice: true,
      descriptionAr: true,
      descriptionFr: true,
      createdAt: true,
    },
  });

  const formAction = `/${locale}/products`;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-lg font-semibold text-black">{t("title")}</h1>
          <div className="mt-1 text-sm text-zinc-600">{t("subtitle")}</div>
        </div>
        <form className="flex flex-col gap-2 md:flex-row md:items-center" action={formAction} method="get">
          <input
            name="code"
            defaultValue={codeQuery}
            placeholder={t("searchPlaceholder")}
            className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-black outline-none focus:border-amber-500"
          />
          <select
            name="gender"
            defaultValue={gender}
            className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm text-black outline-none focus:border-amber-500"
          >
            <option value="">{t("all")}</option>
            <option value="Male">{t("male")}</option>
            <option value="Female">{t("female")}</option>
          </select>
          <button
            type="submit"
            className="h-10 rounded-xl bg-zinc-950 px-4 text-sm font-medium text-amber-200 hover:bg-zinc-900"
          >
            {tc("search")}
          </button>
        </form>
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-zinc-50 text-zinc-700">
              <tr>
                <th className="px-4 py-3 text-start font-medium">{t("code")}</th>
                <th className="px-4 py-3 text-start font-medium">{t("name")}</th>
                <th className="px-4 py-3 text-start font-medium">{t("gender")}</th>
                <th className="px-4 py-3 text-start font-medium">{t("stock")}</th>
                <th className="px-4 py-3 text-start font-medium">{t("cost")}</th>
                <th className="px-4 py-3 text-start font-medium">{t("defaultPrice")}</th>
                <th className="px-4 py-3 text-start font-medium">{t("actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {perfumes.map((p) => {
                const low = p.quantity < 5;
                return (
                  <tr key={p.id} className="hover:bg-zinc-50/80">
                    <td className="px-4 py-3 font-semibold text-black">{p.code}</td>
                    <td className="px-4 py-3 text-black">{p.name ?? "—"}</td>
                    <td className="px-4 py-3 text-zinc-800">
                      {p.gender === "Male" ? t("male") : t("female")}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={[
                          "inline-flex items-center rounded-full px-2 py-0.5 font-semibold",
                          low ? "bg-red-50 text-red-700" : "bg-zinc-100 text-zinc-800",
                        ].join(" ")}
                      >
                        {p.quantity}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-black">
                      {formatMoney(p.costPrice, locale)} {tc("currency")}
                    </td>
                    <td className="px-4 py-3 text-black">
                      {formatMoney(p.defaultSellingPrice, locale)} {tc("currency")}
                    </td>
                    <td className="px-4 py-3">
                      <ProductRowActions perfume={p} />
                    </td>
                  </tr>
                );
              })}
              {perfumes.length === 0 ? (
                <tr>
                  <td className="px-4 py-10 text-center text-zinc-500" colSpan={7}>
                    {t("noResults")}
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
