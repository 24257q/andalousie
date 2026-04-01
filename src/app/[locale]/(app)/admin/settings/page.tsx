import { getTranslations } from "next-intl/server";
import { getSiteSettings } from "@/lib/site-settings";
import { updateSiteSettingsAction } from "@/app/_actions/site-settings";
import { idleResult } from "@/lib/action-result";
import { SettingsForm } from "./settings-form";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const t = await getTranslations("Settings");
  const settings = await getSiteSettings();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-black">{t("title")}</h1>
        <p className="mt-1 text-sm text-zinc-600">{t("subtitle")}</p>
      </div>

      <SettingsForm
        initial={{
          rentMonthly: settings.rentMonthly,
          electricityMonthly: settings.electricityMonthly,
          whatsappPhone: settings.whatsappPhone ?? "",
        }}
        idleResult={idleResult}
        saveLabel={t("save")}
        rentLabel={t("rent")}
        electricityLabel={t("electricity")}
        whatsappLabel={t("whatsapp")}
        action={updateSiteSettingsAction}
      />
    </div>
  );
}
