import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import { formatDate } from "@/lib/utils";

const statusColors: Record<string, string> = {
  PRESENT: "bg-green-100 text-green-700",
  ABSENT: "bg-red-100 text-red-700",
  HALF_DAY: "bg-amber-100 text-amber-700",
  REMOTE: "bg-blue-100 text-blue-700",
};

export default async function AttendancePage() {
  const session = await auth();
  const t = await getTranslations("attendance");

  const records = await db.attendance.findMany({
    where: { employee: { organizationId: session!.user.organizationId } },
    include: { employee: true },
    orderBy: [{ date: "desc" }, { employee: { nameEn: "asc" } }],
    take: 100,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t("title")}</h1>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-start font-medium text-gray-500">Employee</th>
              <th className="px-4 py-3 text-start font-medium text-gray-500">{t("date")}</th>
              <th className="px-4 py-3 text-start font-medium text-gray-500">{t("checkIn")}</th>
              <th className="px-4 py-3 text-start font-medium text-gray-500">{t("checkOut")}</th>
              <th className="px-4 py-3 text-start font-medium text-gray-500">{t("status")}</th>
            </tr>
          </thead>
          <tbody>
            {records.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-gray-400">
                  No attendance records yet.
                </td>
              </tr>
            ) : (
              records.map((rec) => (
                <tr key={rec.id} className="border-b border-gray-100 last:border-0">
                  <td className="px-4 py-3 font-medium text-gray-900">{rec.employee.nameEn}</td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(rec.date)}</td>
                  <td className="px-4 py-3 text-gray-500">
                    {rec.checkIn ? new Date(rec.checkIn).toLocaleTimeString("en-SA", { hour: "2-digit", minute: "2-digit" }) : "—"}
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {rec.checkOut ? new Date(rec.checkOut).toLocaleTimeString("en-SA", { hour: "2-digit", minute: "2-digit" }) : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[rec.status] ?? ""}`}>
                      {t(rec.status.toLowerCase().replace("_", "") as any)}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
