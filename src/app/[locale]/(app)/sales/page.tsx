import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { SaleForm } from "./sale-form";

export const dynamic = "force-dynamic";

export default async function SalesPage() {
  const t = await getTranslations("Sales");
  const perfumes = await prisma.perfume.findMany({
    orderBy: [{ code: "asc" }],
    select: { id: true, code: true, name: true, gender: true, quantity: true, costPrice: true, defaultSellingPrice: true },
  });

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
        <h1 className="text-lg font-semibold text-black">{t("title")}</h1>
        <div className="mt-1 text-sm text-zinc-600">{t("subtitle")}</div>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
        {perfumes.length === 0 ? (
          <div className="text-sm text-zinc-600">{t("noProducts")}</div>
        ) : (
          <SaleForm perfumes={perfumes} />
        )}
      </div>
    </div>
  );
}
