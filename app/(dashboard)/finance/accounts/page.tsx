import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import { NewAccountDialog } from "./NewAccountDialog";

const typeColors: Record<string, string> = {
  ASSET: "bg-blue-100 text-blue-700",
  LIABILITY: "bg-red-100 text-red-700",
  EQUITY: "bg-purple-100 text-purple-700",
  REVENUE: "bg-green-100 text-green-700",
  EXPENSE: "bg-amber-100 text-amber-700",
};

export default async function AccountsPage() {
  const session = await auth();
  const t = await getTranslations("accounts");

  const accounts = await db.chartOfAccount.findMany({
    where: { organizationId: session!.user.organizationId },
    orderBy: [{ type: "asc" }, { code: "asc" }],
  });

  const grouped = accounts.reduce<Record<string, typeof accounts>>(
    (acc, account) => {
      if (!acc[account.type]) acc[account.type] = [];
      acc[account.type].push(account);
      return acc;
    },
    {}
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t("title")}</h1>
        <NewAccountDialog />
      </div>

      {Object.entries(grouped).map(([type, accs]) => (
        <div key={type} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
            <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${typeColors[type] ?? ""}`}>
              {t(type.toLowerCase() as any)}
            </span>
          </div>
          <table className="w-full text-sm">
            <thead className="border-b border-gray-100">
              <tr>
                <th className="px-4 py-2.5 text-start font-medium text-gray-500">{t("code")}</th>
                <th className="px-4 py-2.5 text-start font-medium text-gray-500">{t("name")} (EN)</th>
                <th className="px-4 py-2.5 text-start font-medium text-gray-500">{t("name")} (AR)</th>
              </tr>
            </thead>
            <tbody>
              {accs.map((acc) => (
                <tr key={acc.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-4 py-3 font-mono text-gray-600">{acc.code}</td>
                  <td className="px-4 py-3 text-gray-900">{acc.nameEn}</td>
                  <td className="px-4 py-3 text-gray-900" dir="rtl">{acc.nameAr}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      {accounts.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">
          No accounts yet. Create your chart of accounts to start recording transactions.
        </div>
      )}
    </div>
  );
}
