"use server";

import { prisma } from "@/lib/prisma";
import { TransactionType } from "@/generated/prisma/enums";
import type { ActionResult } from "@/lib/action-result";
import { revalidateLocalized } from "@/lib/revalidate-i18n";

export async function createWithdrawal(input: { amount: number; note?: string }) {
  const amount = Math.trunc(input.amount);
  if (!Number.isFinite(amount) || amount <= 0) throw new Error("مبلغ السحب يجب أن يكون أكبر من صفر");

  await prisma.$transaction(async (tx) => {
    const cashBox =
      (await tx.cashBox.findFirst()) ?? (await tx.cashBox.create({ data: { balance: 0 } }));
    if (cashBox.balance < amount) throw new Error("رصيد الصندوق غير كافٍ لإتمام السحب");

    await tx.cashBox.update({
      where: { id: cashBox.id },
      data: { balance: { decrement: amount } },
    });

    await tx.transaction.create({
      data: {
        type: TransactionType.WITHDRAWAL,
        amount,
        note: input.note?.trim() || null,
      },
    });
  });

  revalidateLocalized("/dashboard");
  revalidateLocalized("/finance");
  revalidateLocalized("/analytics");
}

export async function createWithdrawalAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  try {
    const amount = Number(formData.get("amount"));
    const note = String(formData.get("note") ?? "").trim() || undefined;
    await createWithdrawal({ amount, note });
    return { ok: true, message: "تم تنفيذ عملية السحب بنجاح." };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "حدث خطأ أثناء تنفيذ السحب.",
    };
  }
}
