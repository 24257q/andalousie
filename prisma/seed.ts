import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client";
import { Gender } from "../src/generated/prisma/enums";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is missing");
}

const adapter = new PrismaMariaDb(databaseUrl);
const prisma = new PrismaClient({ adapter });

function generatePerfumeCodes(prefix: "M" | "F", from: number, to: number) {
  const codes: string[] = [];
  for (let i = from; i <= to; i++) codes.push(`${prefix}${i}`);
  return codes;
}

async function main() {
  const maleCodes = generatePerfumeCodes("M", 1, 84);
  const femaleCodes = generatePerfumeCodes("F", 1, 50);

  const all = [
    ...maleCodes.map((code) => ({ code, gender: Gender.Male })),
    ...femaleCodes.map((code) => ({ code, gender: Gender.Female })),
  ];

  for (const p of all) {
    await prisma.perfume.upsert({
      where: { code: p.code },
      update: { gender: p.gender },
      create: {
        code: p.code,
        gender: p.gender,
        quantity: 0,
        costPrice: 2500,
        defaultSellingPrice: 3500,
      },
    });
  }

  // Single cash box (id is auto); create if missing
  const existingCashBox = await prisma.cashBox.findFirst();
  if (!existingCashBox) {
    await prisma.cashBox.create({ data: { balance: 0 } });
  }

  await prisma.siteSettings.upsert({
    where: { id: 1 },
    create: {
      id: 1,
      rentMonthly: 75000,
      electricityMonthly: 7500,
      whatsappPhone: "+22200000000",
    },
    update: {},
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

