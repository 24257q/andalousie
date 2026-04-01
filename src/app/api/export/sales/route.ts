import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function csvEscape(value: string | number | null | undefined) {
  const raw = value == null ? "" : String(value);
  if (raw.includes(",") || raw.includes('"') || raw.includes("\n")) {
    return `"${raw.replaceAll('"', '""')}"`;
  }
  return raw;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const format = (searchParams.get("format") ?? "csv").toLowerCase();

  const sales = await prisma.sale.findMany({
    orderBy: [{ createdAt: "desc" }],
    include: { perfume: { select: { code: true, name: true, costPrice: true } } },
  });

  if (format === "json") {
    return NextResponse.json(sales, {
      headers: {
        "Content-Disposition": `attachment; filename="sales-export.json"`,
      },
    });
  }

  const header = [
    "id",
    "perfumeCode",
    "perfumeName",
    "quantity",
    "costPrice",
    "sellingPrice",
    "totalPrice",
    "profit",
    "createdAt",
  ];
  const rows = sales.map((s) => [
    s.id,
    s.perfume.code,
    s.perfume.name ?? "",
    s.quantity,
    s.perfume.costPrice,
    s.sellingPrice,
    s.totalPrice,
    s.profit,
    s.createdAt.toISOString(),
  ]);

  const csv = [header, ...rows].map((row) => row.map(csvEscape).join(",")).join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="sales-export.csv"`,
    },
  });
}

