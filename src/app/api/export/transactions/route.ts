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

  const transactions = await prisma.transaction.findMany({
    orderBy: [{ createdAt: "desc" }],
  });

  if (format === "json") {
    return NextResponse.json(transactions, {
      headers: {
        "Content-Disposition": `attachment; filename="transactions-export.json"`,
      },
    });
  }

  const header = ["id", "type", "amount", "note", "createdAt"];
  const rows = transactions.map((t) => [t.id, t.type, t.amount, t.note ?? "", t.createdAt.toISOString()]);
  const csv = [header, ...rows].map((row) => row.map(csvEscape).join(",")).join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="transactions-export.csv"`,
    },
  });
}

