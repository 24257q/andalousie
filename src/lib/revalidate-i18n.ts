import { revalidatePath } from "next/cache";
import { routing } from "@/i18n/routing";

/** Revalidate a path for every locale, e.g. path = "/products" or "/" */
export function revalidateLocalized(path: string) {
  const suffix = path === "/" ? "" : path;
  for (const locale of routing.locales) {
    revalidatePath(`/${locale}${suffix}`);
  }
}
