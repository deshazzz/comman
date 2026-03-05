import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import { formatCurrency } from "@/lib/utils";
import { TrendingUp, FileText, Users, Clock } from "lucide-react";

async function getDashboardStats(organizationId: string) {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [totalRevenue, outstandingCount, totalEmployees, pendingLeaves] =
    await Promise.all([
      db.invoice.aggregate({
        where: {
          organizationId,
          status: "FINALIZED",
          issueDate: { gte: startOfMonth },
        },
        _sum: { total: true },
      }),
      db.invoice.count({
        where: { organizationId, status: "DRAFT" },
      }),
      db.employee.count({
        where: { organizationId, isActive: true },
      }),
      db.leaveRequest.count({
        where: {
          employee: { organizationId },
          status: "PENDING",
        },
      }),
    ]);

  const recentInvoices = await db.invoice.findMany({
    where: { organizationId },
    include: { customer: true },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  return {
    totalRevenue: Number(totalRevenue._sum.total ?? 0),
    outstandingCount,
    totalEmployees,
    pendingLeaves,
    recentInvoices,
  };
}

export default async function DashboardPage() {
  const session = await auth();
  const t = await getTranslations("dashboard");
  const tInvoice = await getTranslations("invoices");

  const stats = await getDashboardStats(session!.user.organizationId);

  const kpis = [
    {
      label: t("totalRevenue"),
      value: formatCurrency(stats.totalRevenue),
      icon: <TrendingUp className="w-6 h-6 text-primary-600" />,
      sub: t("thisMonth"),
      bg: "bg-primary-50",
    },
    {
      label: t("outstandingInvoices"),
      value: String(stats.outstandingCount),
      icon: <FileText className="w-6 h-6 text-amber-600" />,
      sub: "Draft invoices",
      bg: "bg-amber-50",
    },
    {
      label: t("totalEmployees"),
      value: String(stats.totalEmployees),
      icon: <Users className="w-6 h-6 text-blue-600" />,
      sub: "Active employees",
      bg: "bg-blue-50",
    },
    {
      label: t("pendingLeaves"),
      value: String(stats.pendingLeaves),
      icon: <Clock className="w-6 h-6 text-purple-600" />,
      sub: "Awaiting approval",
      bg: "bg-purple-50",
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{t("title")}</h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4"
          >
            <div className={`p-3 rounded-xl ${kpi.bg}`}>{kpi.icon}</div>
            <div>
              <p className="text-sm text-gray-500">{kpi.label}</p>
              <p className="text-2xl font-bold text-gray-900 mt-0.5">
                {kpi.value}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">{kpi.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Invoices */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-4">
          {t("recentInvoices")}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-start border-b border-gray-100">
                <th className="pb-3 font-medium text-gray-500 text-start">
                  {tInvoice("number")}
                </th>
                <th className="pb-3 font-medium text-gray-500 text-start">
                  {tInvoice("customer")}
                </th>
                <th className="pb-3 font-medium text-gray-500 text-start">
                  {tInvoice("status")}
                </th>
                <th className="pb-3 font-medium text-gray-500 text-end">
                  {tInvoice("amount")}
                </th>
              </tr>
            </thead>
            <tbody>
              {stats.recentInvoices.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-gray-400">
                    No invoices yet
                  </td>
                </tr>
              ) : (
                stats.recentInvoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-gray-50 last:border-0">
                    <td className="py-3 font-mono text-gray-700">
                      {inv.serialNumber}
                    </td>
                    <td className="py-3 text-gray-700">{inv.customer.nameEn}</td>
                    <td className="py-3">
                      <StatusBadge status={inv.status} />
                    </td>
                    <td className="py-3 text-end font-medium text-gray-900">
                      {formatCurrency(Number(inv.total))}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    DRAFT: "bg-amber-100 text-amber-700",
    FINALIZED: "bg-green-100 text-green-700",
    CANCELLED: "bg-red-100 text-red-700",
  };
  const labels: Record<string, string> = {
    DRAFT: "Draft",
    FINALIZED: "Finalized",
    CANCELLED: "Cancelled",
  };
  return (
    <span
      className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${styles[status] ?? ""}`}
    >
      {labels[status] ?? status}
    </span>
  );
}
