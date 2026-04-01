import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { NextResponse } from "next/server";
import { getYearReportData } from "@/lib/reports";

export const runtime = "nodejs";

function money(v: number) {
  return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(v)} MRO`;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const year = Number(searchParams.get("year")) || new Date().getFullYear();
  const report = await getYearReportData(year);

  const pdf = await PDFDocument.create();
  let page = pdf.addPage([595, 842]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const gold = rgb(1, 0.84, 0);
  const white = rgb(1, 1, 1);

  let y = 800;
  const draw = (text: string, size = 11, color = white) => {
    page.drawText(text, { x: 40, y, size, font, color });
    y -= size + 7;
  };

  page.drawRectangle({ x: 0, y: 0, width: 595, height: 842, color: rgb(0, 0, 0) });
  draw("Dar Al-Andalusi Perfumes", 18, gold);
  draw(`Inventory & Financial Report - ${year}`, 12, gold);
  y -= 8;
  draw(`Total sales count: ${report.totals.salesCount}`);
  draw(`Total income: ${money(report.totals.income)}`);
  draw(`Total withdrawals: ${money(report.totals.withdrawals)}`);
  draw(`Total expenses: ${money(report.totals.expenses)}`);
  draw(`Net result: ${money(report.totals.net)}`);
  y -= 8;
  draw("Monthly breakdown", 12, gold);

  for (const m of report.monthly) {
    if (y < 60) {
      page = pdf.addPage([595, 842]);
      page.drawRectangle({ x: 0, y: 0, width: 595, height: 842, color: rgb(0, 0, 0) });
      y = 800;
    }
    draw(
      `M${m.month}: sales=${m.salesCount} | income=${money(m.income)} | withdrawals=${money(
        m.withdrawals,
      )} | expenses=${money(m.expenses)} | net=${money(m.net)}`,
      9,
    );
  }

  y -= 10;
  draw("Current stock (first 60 products)", 12, gold);
  for (const p of report.stock.slice(0, 60)) {
    if (y < 60) {
      page = pdf.addPage([595, 842]);
      page.drawRectangle({ x: 0, y: 0, width: 595, height: 842, color: rgb(0, 0, 0) });
      y = 800;
    }
    draw(`${p.code} - ${p.name ?? "-"} - qty: ${p.quantity}`, 9);
  }

  const bytes = await pdf.save();
  const body = Buffer.from(bytes);
  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename=\"andalusi-report-${year}.pdf\"`,
    },
  });
}

