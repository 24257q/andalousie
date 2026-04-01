import type { ReactNode } from "react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { NavLink } from "@/components/nav-link";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Link } from "@/i18n/navigation";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const t = await getTranslations("Nav");
  const tc = await getTranslations("Common");

  return (
    <div className="min-h-full bg-white">
      <header className="sticky top-0 z-20 border-b border-amber-600/40 bg-zinc-950 text-amber-100 shadow-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <Image
              src="/andalusi-logo.png"
              alt="Dar Al-Andalusi logo"
              width={44}
              height={44}
              className="shrink-0 rounded-full border border-amber-500/70 bg-white object-cover"
            />
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-base font-semibold leading-tight text-amber-50">✦ {tc("brand")}</span>
              <span className="truncate text-xs text-amber-200/80">Dar Al-Andalusi Perfumes</span>
            </div>
          </Link>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <LanguageSwitcher />
            <nav className="flex flex-wrap items-center justify-end gap-1">
              <NavLink href="/">{t("home")}</NavLink>
              <NavLink href="/dashboard">{t("dashboard")}</NavLink>
              <NavLink href="/products">{t("products")}</NavLink>
              <NavLink href="/sales">{t("sales")}</NavLink>
              <NavLink href="/sales-history">{t("salesHistory")}</NavLink>
              <NavLink href="/finance">{t("finance")}</NavLink>
              <NavLink href="/analytics">{t("analytics")}</NavLink>
              <NavLink href="/admin/reports">{t("reports")}</NavLink>
              <NavLink href="/admin/settings">{t("settings")}</NavLink>
            </nav>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 text-zinc-900">{children}</main>
    </div>
  );
}
