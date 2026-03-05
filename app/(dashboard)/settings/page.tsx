import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import { OrgForm } from "./OrgForm";

export default async function SettingsPage() {
  const session = await auth();
  const t = await getTranslations("settings");

  const org = await db.organization.findUnique({
    where: { id: session!.user.organizationId },
  });

  if (!org) return null;

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{t("title")}</h1>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-800 mb-5">{t("orgProfile")}</h2>
        <OrgForm org={org} />
      </div>
    </div>
  );
}
