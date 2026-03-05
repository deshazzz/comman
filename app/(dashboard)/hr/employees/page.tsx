import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Plus, User } from "lucide-react";

export default async function EmployeesPage() {
  const session = await auth();
  const t = await getTranslations("employees");

  const employees = await db.employee.findMany({
    where: { organizationId: session!.user.organizationId },
    include: { department: true },
    orderBy: { nameEn: "asc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t("title")}</h1>
        <Link
          href="/hr/employees/new"
          className="inline-flex items-center gap-2 bg-primary-900 hover:bg-primary-800 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
        >
          <Plus className="w-4 h-4" />
          {t("new")}
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {employees.length === 0 ? (
          <div className="col-span-3 bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">
            No employees yet.
          </div>
        ) : (
          employees.map((emp) => {
            // GOSI calculation
            const gosiEmployee = Number(emp.salary) * 0.0975;
            const gosiEmployer = Number(emp.salary) * 0.1175;
            return (
              <div key={emp.id} className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-primary-700" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{emp.nameEn}</p>
                    <p className="text-sm text-gray-500" dir="rtl">{emp.nameAr}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{emp.jobTitleEn}</p>
                  </div>
                </div>

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">{t("department")}</span>
                    <span className="text-gray-700">{emp.department.nameEn}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">{t("hireDate")}</span>
                    <span className="text-gray-700">{formatDate(emp.hireDate)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">{t("salary")}</span>
                    <span className="font-medium text-gray-900">{formatCurrency(Number(emp.salary))}</span>
                  </div>
                  <div className="border-t border-gray-100 pt-1.5 mt-1.5">
                    <p className="text-xs text-gray-400 mb-1">GOSI</p>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Employee (9.75%)</span>
                      <span className="text-gray-700">{formatCurrency(gosiEmployee)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Employer (11.75%)</span>
                      <span className="text-gray-700">{formatCurrency(gosiEmployer)}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-3">
                  <span
                    className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                      emp.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {emp.isActive ? t("active") : t("inactive")}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
