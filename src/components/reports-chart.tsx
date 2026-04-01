"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Row = {
  month: number;
  income: number;
  expenses: number;
  withdrawals: number;
  net: number;
};

export function ReportsChart({ data }: { data: Row[] }) {
  const chartData = data.map((d) => ({
    ...d,
    label: `${d.month}`,
  }));

  return (
    <div className="h-80 w-full rounded-2xl border border-yellow-600/40 bg-black p-3">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#444" />
          <XAxis dataKey="label" stroke="#FFD700" />
          <YAxis stroke="#FFD700" />
          <Tooltip />
          <Legend />
          <Bar dataKey="income" name="الدخل / Revenu" fill="#FFD700" />
          <Bar dataKey="expenses" name="المصاريف / Dépenses" fill="#9CA3AF" />
          <Bar dataKey="withdrawals" name="السحوبات / Retraits" fill="#EF4444" />
          <Bar dataKey="net" name="الصافي / Net" fill="#22C55E" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

