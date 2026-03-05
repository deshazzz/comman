import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Plus } from "lucide-react";

export default async function InvoicesPage() {
  const session = await auth();
  const t = await getTranslations("invoices");

  const invoices = await db.invoice.findMany({
    where: { organizationId: session!.user.organizationId },
    include: { customer: true },
    orderBy: { createdAt: "desc" },
  });

  const statusStyle: Record<string, string> = {
    DRAFT: "bg-amber-100 text-amber-700",
    FINALIZED: "bg-green-100 text-green-700",
    CANCELLED: "bg-red-100 text-red-700",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t("title")}</h1>
        <Link
          href="/finance/invoices/new"
          className="inline-flex items-center gap-2 bg-primary-900 hover:bg-primary-800 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
        >
          <Plus className="w-4 h-4" />
          {t("new")}
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-start font-medium text-gray-500">{t("number")}</th>
              <th className="px-4 py-3 text-start font-medium text-gray-500">{t("customer")}</th>
              <th className="px-4 py-3 text-start font-medium text-gray-500">{t("type")}</th>
              <th className="px-4 py-3 text-start font-medium text-gray-500">{t("issueDate")}</th>
              <th className="px-4 py-3 text-start font-medium text-gray-500">{t("status")}</th>
              <th className="px-4 py-3 text-end font-medium text-gray-500">{t("amount")}</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {invoices.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-gray-400">
                  No invoices yet. Create your first ZATCA-compliant invoice.
                </td>
              </tr>
            ) : (
              invoices.map((inv) => (
                <tr key={inv.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-gray-700">{inv.serialNumber}</td>
                  <td className="px-4 py-3 text-gray-700">{inv.customer.nameEn}</td>
                  <td className="px-4 py-3 text-gray-500">
                    {inv.invoiceType === "STANDARD" ? t("standard") : t("simplified")}
                  </td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(inv.issueDate)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${statusStyle[inv.status] ?? ""}`}>
                      {t(inv.status.toLowerCase() as any)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-end font-medium text-gray-900">
                    {formatCurrency(Number(inv.total))}
                  </td>
                  <td className="px-4 py-3 text-end">
                    <Link
                      href={`/finance/invoices/${inv.id}`}
                      className="text-primary-700 hover:underline text-xs"
                    >
                      View
                    </Link>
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
