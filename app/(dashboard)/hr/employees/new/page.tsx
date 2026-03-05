"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

interface Department {
  id: string;
  nameEn: string;
}

export default function NewEmployeePage() {
  const t = useTranslations("employees");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    nameEn: "",
    nameAr: "",
    nationalId: "",
    iqama: "",
    email: "",
    phone: "",
    jobTitleEn: "",
    jobTitleAr: "",
    departmentId: "",
    employmentType: "FULL_TIME",
    hireDate: new Date().toISOString().split("T")[0],
    salary: "",
    gosiNumber: "",
  });

  useEffect(() => {
    fetch("/api/departments").then((r) => r.json()).then(setDepartments);
  }, []);

  function update(field: string, value: string) {
    setForm((p) => ({ ...p, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed to create employee");
      router.push("/hr/employees");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const Field = ({
    label,
    field,
    type = "text",
    required = false,
    dir,
    placeholder,
  }: {
    label: string;
    field: string;
    type?: string;
    required?: boolean;
    dir?: string;
    placeholder?: string;
  }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}{required && " *"}</label>
      <input
        type={type}
        value={(form as any)[field]}
        onChange={(e) => update(field, e.target.value)}
        required={required}
        dir={dir}
        placeholder={placeholder}
        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
      />
    </div>
  );

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{t("new")}</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <h2 className="font-semibold text-gray-800">Personal Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label={t("name") + " (EN)"} field="nameEn" required />
            <Field label={t("name") + " (AR)"} field="nameAr" required dir="rtl" />
            <Field label={t("nationalId")} field="nationalId" />
            <Field label={t("iqama")} field="iqama" />
            <Field label="Email" field="email" type="email" />
            <Field label="Phone" field="phone" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <h2 className="font-semibold text-gray-800">Employment Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label={t("jobTitle") + " (EN)"} field="jobTitleEn" required />
            <Field label={t("jobTitle") + " (AR)"} field="jobTitleAr" dir="rtl" />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t("department")} *</label>
              <select
                value={form.departmentId}
                onChange={(e) => update("departmentId", e.target.value)}
                required
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select department...</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.nameEn}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t("employmentType")}</label>
              <select
                value={form.employmentType}
                onChange={(e) => update("employmentType", e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="FULL_TIME">{t("fullTime")}</option>
                <option value="PART_TIME">{t("partTime")}</option>
                <option value="CONTRACT">{t("contract")}</option>
              </select>
            </div>
            <Field label={t("hireDate")} field="hireDate" type="date" required />
            <Field label={t("salary")} field="salary" type="number" required />
            <Field label={t("gosiNumber")} field="gosiNumber" />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="bg-primary-900 hover:bg-primary-800 text-white text-sm font-medium px-6 py-2.5 rounded-lg transition disabled:opacity-60"
          >
            {loading ? tCommon("loading") : tCommon("save")}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="border border-gray-300 text-gray-700 text-sm font-medium px-6 py-2.5 rounded-lg transition hover:bg-gray-50"
          >
            {tCommon("cancel")}
          </button>
        </div>
      </form>
    </div>
  );
}
