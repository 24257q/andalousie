"use server";

import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/action-result";
import { revalidateLocalized } from "@/lib/revalidate-i18n";

export async function updatePerfumeQuantity(perfumeId: number, quantity: number) {
  if (!Number.isFinite(perfumeId) || perfumeId <= 0) throw new Error("العطر المحدد غير صالح");
  if (!Number.isFinite(quantity) || quantity < 0) throw new Error("الكمية يجب أن تكون أكبر أو تساوي صفر");

  await prisma.perfume.update({
    where: { id: perfumeId },
    data: { quantity: Math.trunc(quantity) },
  });

  revalidateLocalized("/products");
  revalidateLocalized("/dashboard");
  revalidateLocalized("/sales");
  revalidateLocalized("/analytics");
}

export async function updatePerfumeDetails(input: {
  perfumeId: number;
  quantity: number;
  costPrice: number;
  defaultSellingPrice: number;
  name?: string;
  descriptionAr?: string | null;
  descriptionFr?: string | null;
}) {
  const perfumeId = Math.trunc(input.perfumeId);
  const quantity = Math.trunc(input.quantity);
  const costPrice = Math.trunc(input.costPrice);
  const defaultSellingPrice = Math.trunc(input.defaultSellingPrice);
  const name = input.name?.trim() || null;
  const descriptionAr = input.descriptionAr?.trim() || null;
  const descriptionFr = input.descriptionFr?.trim() || null;

  if (!Number.isFinite(perfumeId) || perfumeId <= 0) throw new Error("العطر المحدد غير صالح");
  if (!Number.isFinite(quantity) || quantity < 0) throw new Error("الكمية يجب أن تكون أكبر أو تساوي صفر");
  if (!Number.isFinite(costPrice) || costPrice < 0) throw new Error("سعر التكلفة يجب أن يكون أكبر أو يساوي صفر");
  if (!Number.isFinite(defaultSellingPrice) || defaultSellingPrice <= 0) {
    throw new Error("سعر البيع الافتراضي يجب أن يكون أكبر من صفر");
  }

  await prisma.perfume.update({
    where: { id: perfumeId },
    data: {
      quantity,
      costPrice,
      defaultSellingPrice,
      name,
      descriptionAr,
      descriptionFr,
    },
  });

  revalidateLocalized("/products");
  revalidateLocalized("/dashboard");
  revalidateLocalized("/sales");
  revalidateLocalized("/analytics");
  revalidateLocalized("/");
}

export async function addStock(perfumeId: number, amount: number) {
  const id = Math.trunc(perfumeId);
  const addAmount = Math.trunc(amount);
  if (!Number.isFinite(id) || id <= 0) throw new Error("العطر المحدد غير صالح");
  if (!Number.isFinite(addAmount) || addAmount <= 0) throw new Error("الكمية المضافة يجب أن تكون أكبر من صفر");

  await prisma.perfume.update({
    where: { id },
    data: { quantity: { increment: addAmount } },
  });

  revalidateLocalized("/products");
  revalidateLocalized("/dashboard");
  revalidateLocalized("/sales");
  revalidateLocalized("/analytics");
}

export async function updatePerfumeDetailsAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  try {
    const perfumeId = Number(formData.get("perfumeId"));
    const quantity = Number(formData.get("quantity"));
    const costPrice = Number(formData.get("costPrice"));
    const defaultSellingPrice = Number(formData.get("defaultSellingPrice"));
    const name = String(formData.get("name") ?? "");
    const descriptionAr = String(formData.get("descriptionAr") ?? "");
    const descriptionFr = String(formData.get("descriptionFr") ?? "");

    await updatePerfumeDetails({
      perfumeId,
      quantity,
      costPrice,
      defaultSellingPrice,
      name,
      descriptionAr,
      descriptionFr,
    });
    return { ok: true, message: "تم تحديث بيانات العطر بنجاح." };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "حدث خطأ أثناء تحديث المنتج.",
    };
  }
}

export async function addStockAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  try {
    const perfumeId = Number(formData.get("perfumeId"));
    const amount = Number(formData.get("amount"));
    await addStock(perfumeId, amount);
    return { ok: true, message: "تمت إضافة المخزون بنجاح." };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "حدث خطأ أثناء إضافة المخزون.",
    };
  }
}
