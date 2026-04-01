"use server";

import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/action-result";
import { revalidateLocalized } from "@/lib/revalidate-i18n";

export async function updateSiteSettingsAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  try {
    const rentMonthly = Math.trunc(Number(formData.get("rentMonthly")));
    const electricityMonthly = Math.trunc(Number(formData.get("electricityMonthly")));
    const whatsappPhone = String(formData.get("whatsappPhone") ?? "").trim() || null;

    if (!Number.isFinite(rentMonthly) || rentMonthly < 0) throw new Error("قيمة الإيجار غير صالحة");
    if (!Number.isFinite(electricityMonthly) || electricityMonthly < 0) throw new Error("قيمة الكهرباء غير صالحة");

    await prisma.siteSettings.upsert({
      where: { id: 1 },
      create: {
        id: 1,
        rentMonthly,
        electricityMonthly,
        whatsappPhone,
      },
      update: {
        rentMonthly,
        electricityMonthly,
        whatsappPhone,
      },
    });

    revalidateLocalized("/admin/reports");
    revalidateLocalized("/admin/settings");
    revalidateLocalized("/");
    return { ok: true, message: "تم حفظ الإعدادات." };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "تعذر حفظ الإعدادات.",
    };
  }
}
