import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import { NewDepartmentDialog } from "./NewDepartmentDialog";
import { Building2 } from "lucide-react";

export default async function DepartmentsPage() {
  const session = await auth();
  const t = await getTranslations("nav");

  const departments = await db.department.findMany({
    where: { organizationId: session!.user.organizationId },
    include: { _count: { select: { employees: true } } },
    orderBy: { nameEn: "asc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t("departments")}</h1>
        <NewDepartmentDialog />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {departments.length === 0 ? (
          <div className="col-span-3 bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">
            No departments yet.
          </div>
        ) : (
          departments.map((dept) => (
            <div key={dept.id} className="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4">
              <div className="p-3 bg-blue-50 rounded-xl">
                <Building2 className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">{dept.nameEn}</p>
                <p className="text-sm text-gray-500" dir="rtl">{dept.nameAr}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {dept._count.employees} employee{dept._count.employees !== 1 ? "s" : ""}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
