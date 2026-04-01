"use server";

import { prisma } from "@/lib/prisma";
import { TransactionType } from "@/generated/prisma/enums";
import type { ActionResult } from "@/lib/action-result";
import { revalidateLocalized } from "@/lib/revalidate-i18n";

async function getOrCreateCashBoxId() {
  const existing = await prisma.cashBox.findFirst({ select: { id: true } });
  if (existing) return existing.id;
  const created = await prisma.cashBox.create({ data: { balance: 0 }, select: { id: true } });
  return created.id;
}

export async function createSale(input: {
  perfumeId: number;
  quantity: number;
  sellingPrice: number;
  note?: string;
}) {
  const perfumeId = Math.trunc(input.perfumeId);
  const qty = Math.trunc(input.quantity);
  const sellingPrice = Math.trunc(input.sellingPrice);

  if (!Number.isFinite(perfumeId) || perfumeId <= 0) throw new Error("العطر المحدد غير صالح");
  if (!Number.isFinite(qty) || qty <= 0) throw new Error("الكمية يجب أن تكون أكبر من صفر");
  if (!Number.isFinite(sellingPrice) || sellingPrice <= 0) throw new Error("سعر البيع يجب أن يكون أكبر من صفر");

  const cashBoxId = await getOrCreateCashBoxId();

  await prisma.$transaction(async (tx) => {
    const perfume = await tx.perfume.findUnique({
      where: { id: perfumeId },
      select: { id: true, code: true, quantity: true, costPrice: true },
    });
    if (!perfume) throw new Error("العطر غير موجود");
    if (perfume.quantity < qty) {
      throw new Error(`المخزون غير كافٍ للعطر ${perfume.code}. المتوفر حالياً: ${perfume.quantity}`);
    }

    const totalPrice = sellingPrice * qty;
    const profit = (sellingPrice - perfume.costPrice) * qty;

    await tx.perfume.update({
      where: { id: perfumeId },
      data: { quantity: { decrement: qty } },
    });

    await tx.sale.create({
      data: {
        perfumeId,
        quantity: qty,
        sellingPrice,
        totalPrice,
        profit,
      },
    });

    await tx.cashBox.update({
      where: { id: cashBoxId },
      data: { balance: { increment: totalPrice } },
    });

    await tx.transaction.create({
      data: {
        type: TransactionType.SALE,
        amount: totalPrice,
        note: input.note?.trim() || `Sale: ${perfume.code} x${qty}`,
      },
    });
  });

  revalidateLocalized("/dashboard");
  revalidateLocalized("/products");
  revalidateLocalized("/sales");
  revalidateLocalized("/finance");
  revalidateLocalized("/analytics");
}

export async function createSaleAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  try {
    const perfumeId = Number(formData.get("perfumeId"));
    const quantity = Number(formData.get("quantity"));
    const sellingPrice = Number(formData.get("sellingPrice"));
    const note = String(formData.get("note") ?? "").trim() || undefined;

    await createSale({ perfumeId, quantity, sellingPrice, note });
    return { ok: true, message: "تم تسجيل عملية البيع بنجاح." };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "حدث خطأ أثناء تسجيل البيع.",
    };
  }
}
