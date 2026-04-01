import Image from "next/image";
import { getTranslations, getLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/site-settings";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/language-switcher";

export const dynamic = "force-dynamic";

function formatMoney(amount: number, locale: string) {
  return new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "ar", { maximumFractionDigits: 0 }).format(amount);
}

export default async function PublicHomePage() {
  const locale = await getLocale();
  const t = await getTranslations("Home");
  const tc = await getTranslations("Common");
  const tf = await getTranslations("Footer");
  const tw = await getTranslations("WhatsApp");
  const th = await getTranslations("Home");
  const settings = await getSiteSettings();

  const perfumes = await prisma.perfume.findMany({
    orderBy: [{ code: "asc" }],
    take: 24,
    where: { quantity: { gt: 0 } },
    select: {
      id: true,
      code: true,
      name: true,
      descriptionAr: true,
      descriptionFr: true,
      defaultSellingPrice: true,
      gender: true,
    },
  });

  const waDigits = (settings.whatsappPhone ?? "").replace(/\D/g, "");
  const waHref = waDigits ? `https://wa.me/${waDigits}` : undefined;

  return (
    <div className="min-h-full bg-white text-zinc-900">
      <header className="border-b border-amber-600/30 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/andalusi-logo.png"
              alt="Dar Al-Andalusi"
              width={52}
              height={52}
              className="rounded-full border-2 border-amber-500/80 bg-white object-cover shadow-sm"
            />
            <div>
              <p className="text-lg font-semibold text-black">{tc("brand")}</p>
              <p className="text-xs text-zinc-600">{tc("brandShort")}</p>
            </div>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <LanguageSwitcher />
            <Link
              href="/dashboard"
              className="rounded-full border border-zinc-900 bg-zinc-950 px-4 py-2 text-sm font-semibold text-amber-300 transition hover:bg-zinc-900"
            >
              {t("ctaAdmin")}
            </Link>
          </div>
        </div>
      </header>

      <section className="border-b border-amber-600/20 bg-gradient-to-b from-amber-50/80 to-white">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-black md:text-5xl">{t("heroTitle")}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-zinc-700">{t("heroSubtitle")}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a
              href="#collection"
              className="rounded-full bg-amber-500 px-8 py-3 text-sm font-semibold text-black shadow-md transition hover:bg-amber-400"
            >
              {t("ctaShop")}
            </a>
            {waHref ? (
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border-2 border-amber-600 bg-white px-8 py-3 text-sm font-semibold text-zinc-900 transition hover:bg-amber-50"
              >
                {tw("label")}
              </a>
            ) : null}
          </div>
        </div>
      </section>

      <section id="collection" className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-center text-2xl font-semibold text-black">{t("featured")}</h2>
        <p className="mt-2 text-center text-sm text-zinc-600">{t("viewAll")}</p>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {perfumes.map((p) => {
            const desc = locale === "fr" ? p.descriptionFr ?? p.descriptionAr : p.descriptionAr ?? p.descriptionFr;
            return (
              <article
                key={p.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:border-amber-400/60 hover:shadow-md"
              >
                <div className="border-b border-amber-600/20 bg-zinc-50 px-4 py-3">
                  <p className="text-xs font-medium uppercase tracking-wide text-amber-800">{p.code}</p>
                  <h3 className="mt-1 text-lg font-semibold text-black">{p.name ?? p.code}</h3>
                </div>
                <div className="flex flex-1 flex-col px-4 py-4">
                  {desc ? <p className="text-sm leading-relaxed text-zinc-600">{desc}</p> : null}
                  <div className="mt-auto pt-4">
                    <p className="text-2xl font-bold text-black">
                      {formatMoney(p.defaultSellingPrice, locale)}{" "}
                      <span className="text-sm font-medium text-zinc-600">{tc("currency")}</span>
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {perfumes.length === 0 ? (
          <p className="mt-8 text-center text-zinc-500">{th("noProducts")}</p>
        ) : null}
      </section>

      <footer className="border-t border-zinc-200 bg-zinc-50 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 md:flex-row">
          <div className="flex items-center gap-3">
            <Image src="/andalusi-logo.png" alt="" width={40} height={40} className="rounded-full border border-amber-500/50" />
            <div>
              <p className="font-semibold text-black">{tc("brand")}</p>
              <p className="text-xs text-zinc-600">© {new Date().getFullYear()} — {tf("rights")}</p>
            </div>
          </div>
          {waHref ? (
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500"
            >
              <span aria-hidden>💬</span> {tf("contact")} — {tw("label")}
            </a>
          ) : null}
        </div>
      </footer>
    </div>
  );
}
