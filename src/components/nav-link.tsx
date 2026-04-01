"use client";

import { Link, usePathname } from "@/i18n/navigation";

export function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const active = pathname === href || (href !== "/" && pathname?.startsWith(href));

  return (
    <Link
      href={href}
      className={[
        "rounded-xl px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-amber-400 text-black"
          : "text-amber-200/90 hover:bg-amber-400/15",
      ].join(" ")}
    >
      {children}
    </Link>
  );
}
