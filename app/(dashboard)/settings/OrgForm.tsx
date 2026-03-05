"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import type { Organization } from "@prisma/client";

export function OrgForm({ org }: { org: Organization }) {
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    nameEn: org.nameEn,
    nameAr: org.nameAr,
    vatNumber: org.vatNumber,
    crNumber: org.crNumber,
    address: org.address ?? "",
    addressAr: org.addressAr ?? "",
    phone: org.phone ?? "",
    email: org.email ?? "",
  });

  function update(field: string, value: string) {
    setForm((p) => ({ ...p, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/organization", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
    router.refresh();
  }

  const Field = ({
    label,
    field,
    type = "text",
    dir,
    required = false,
  }: {
    label: string;
    field: string;
    type?: string;
    dir?: string;
    required?: boolean;
  }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      <input
        type={type}
        value={(form as any)[field]}
        onChange={(e) => update(field, e.target.value)}
        dir={dir}
        required={required}
        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
      />
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label={t("companyNameEn")} field="nameEn" required />
        <Field label={t("companyNameAr")} field="nameAr" dir="rtl" required />
        <Field label={t("vatNumber")} field="vatNumber" required />
        <Field label={t("crNumber")} field="crNumber" required />
        <Field label={t("address")} field="address" />
        <Field label={t("addressAr")} field="addressAr" dir="rtl" />
        <Field label={t("phone")} field="phone" type="tel" />
        <Field label={t("email")} field="email" type="email" />
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="bg-primary-900 hover:bg-primary-800 text-white text-sm font-medium px-6 py-2.5 rounded-lg transition disabled:opacity-60"
        >
          {loading ? tCommon("loading") : tCommon("save")}
        </button>
        {saved && (
          <span className="text-sm text-green-600 font-medium">{tCommon("success")}</span>
        )}
      </div>
    </form>
  );
}
