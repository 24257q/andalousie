import { TransactionType } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/site-settings";

export type MonthlyReportRow = {
  month: number;
  salesCount: number;
  income: number;
  withdrawals: number;
  expenses: number;
  net: number;
};

export type YearReportData = {
  year: number;
  monthly: MonthlyReportRow[];
  totals: {
    salesCount: number;
    income: number;
    withdrawals: number;
    expenses: number;
    net: number;
  };
  stock: Array<{
    id: number;
    code: string;
    name: string | null;
    quantity: number;
    costPrice: number;
    defaultSellingPrice: number;
  }>;
};

function monthBounds(year: number, monthIndex: number) {
  const start = new Date(year, monthIndex, 1, 0, 0, 0, 0);
  const end = new Date(year, monthIndex + 1, 1, 0, 0, 0, 0);
  return { start, end };
}

export async function getYearReportData(year: number): Promise<YearReportData> {
  const settings = await getSiteSettings();
  const monthlyFixedExpenses = settings.rentMonthly + settings.electricityMonthly;

  const monthly = await Promise.all(
    Array.from({ length: 12 }).map(async (_, idx) => {
      const { start, end } = monthBounds(year, idx);

      const [salesCount, salesAgg, withdrawalsAgg] = await Promise.all([
        prisma.sale.count({ where: { createdAt: { gte: start, lt: end } } }),
        prisma.sale.aggregate({
          where: { createdAt: { gte: start, lt: end } },
          _sum: { totalPrice: true },
        }),
        prisma.transaction.aggregate({
          where: {
            createdAt: { gte: start, lt: end },
            type: TransactionType.WITHDRAWAL,
          },
          _sum: { amount: true },
        }),
      ]);

      const income = salesAgg._sum.totalPrice ?? 0;
      const withdrawals = withdrawalsAgg._sum.amount ?? 0;
      const expenses = monthlyFixedExpenses;
      const net = income - withdrawals - expenses;

      return {
        month: idx + 1,
        salesCount,
        income,
        withdrawals,
        expenses,
        net,
      };
    }),
  );

  const totals = monthly.reduce(
    (acc, m) => ({
      salesCount: acc.salesCount + m.salesCount,
      income: acc.income + m.income,
      withdrawals: acc.withdrawals + m.withdrawals,
      expenses: acc.expenses + m.expenses,
      net: acc.net + m.net,
    }),
    { salesCount: 0, income: 0, withdrawals: 0, expenses: 0, net: 0 },
  );

  const stock = await prisma.perfume.findMany({
    orderBy: [{ code: "asc" }],
    select: {
      id: true,
      code: true,
      name: true,
      quantity: true,
      costPrice: true,
      defaultSellingPrice: true,
    },
  });

  return {
    year,
    monthly,
    totals,
    stock,
  };
}
