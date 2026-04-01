import { prisma } from "@/lib/prisma";

const defaults = {
  rentMonthly: 75000,
  electricityMonthly: 7500,
  whatsappPhone: "+22200000000",
};

export async function getSiteSettings() {
  const row = await prisma.siteSettings.findUnique({ where: { id: 1 } });
  if (!row) {
    return {
      id: 1,
      rentMonthly: defaults.rentMonthly,
      electricityMonthly: defaults.electricityMonthly,
      whatsappPhone: defaults.whatsappPhone,
    };
  }
  return row;
}
