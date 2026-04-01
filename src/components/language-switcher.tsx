"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  return (
    <div className="flex items-center gap-1 rounded-full border border-amber-600/50 bg-white/5 p-0.5 text-xs font-semibold">
      {routing.locales.map((loc) => (
        <button
          key={loc}
          type="button"
          onClick={() => {
            if (loc !== locale) router.replace(pathname, { locale: loc });
          }}
          className={[
            "rounded-full px-2.5 py-1 transition-colors",
            loc === locale ? "bg-amber-400 text-black" : "text-zinc-600 hover:text-black dark:text-zinc-300",
          ].join(" ")}
        >
          {loc.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
