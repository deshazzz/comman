import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import { formatCurrency } from "@/lib/utils";

async function getTrialBalance(organizationId: string) {
  const accounts = await db.chartOfAccount.findMany({
    where: { organizationId },
    include: {
      debitLines: true,
      creditLines: true,
    },
    orderBy: { code: "asc" },
  });

  return accounts
    .map((acc) => {
      const totalDebit = acc.debitLines.reduce((s, l) => s + Number(l.amount), 0);
      const totalCredit = acc.creditLines.reduce((s, l) => s + Number(l.amount), 0);
      return { ...acc, totalDebit, totalCredit };
    })
    .filter((a) => a.totalDebit > 0 || a.totalCredit > 0);
}

async function getProfitLoss(organizationId: string) {
  const accounts = await db.chartOfAccount.findMany({
    where: { organizationId, type: { in: ["REVENUE", "EXPENSE"] } },
    include: { debitLines: true, creditLines: true },
  });

  const revenues = accounts
    .filter((a) => a.type === "REVENUE")
    .map((a) => ({
      ...a,
      amount: a.creditLines.reduce((s, l) => s + Number(l.amount), 0) -
               a.debitLines.reduce((s, l) => s + Number(l.amount), 0),
    }));

  const expenses = accounts
    .filter((a) => a.type === "EXPENSE")
    .map((a) => ({
      ...a,
      amount: a.debitLines.reduce((s, l) => s + Number(l.amount), 0) -
               a.creditLines.reduce((s, l) => s + Number(l.amount), 0),
    }));

  const totalRevenue = revenues.reduce((s, a) => s + a.amount, 0);
  const totalExpenses = expenses.reduce((s, a) => s + a.amount, 0);
  const netIncome = totalRevenue - totalExpenses;

  return { revenues, expenses, totalRevenue, totalExpenses, netIncome };
}

export default async function ReportsPage() {
  const session = await auth();
  const t = await getTranslations("reports");

  const [trialBalance, pl] = await Promise.all([
    getTrialBalance(session!.user.organizationId),
    getProfitLoss(session!.user.organizationId),
  ]);

  const tbTotalDebit = trialBalance.reduce((s, a) => s + a.totalDebit, 0);
  const tbTotalCredit = trialBalance.reduce((s, a) => s + a.totalCredit, 0);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">{t("title")}</h1>

      {/* Trial Balance */}
      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">{t("trialBalance")}</h2>
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-start font-medium text-gray-500">Account</th>
                <th className="px-4 py-3 text-end font-medium text-gray-500">{t("debits")}</th>
                <th className="px-4 py-3 text-end font-medium text-gray-500">{t("credits")}</th>
              </tr>
            </thead>
            <tbody>
              {trialBalance.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-gray-400">
                    No transactions recorded yet.
                  </td>
                </tr>
              ) : (
                trialBalance.map((acc) => (
                  <tr key={acc.id} className="border-b border-gray-50 last:border-0">
                    <td className="px-4 py-3 text-gray-700">
                      <span className="font-mono text-gray-400 me-2">{acc.code}</span>
                      {acc.nameEn}
                    </td>
                    <td className="px-4 py-3 text-end font-mono text-gray-900">
                      {acc.totalDebit > 0 ? formatCurrency(acc.totalDebit) : ""}
                    </td>
                    <td className="px-4 py-3 text-end font-mono text-gray-900">
                      {acc.totalCredit > 0 ? formatCurrency(acc.totalCredit) : ""}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot className="bg-gray-50 border-t border-gray-200 font-semibold">
              <tr>
                <td className="px-4 py-3 text-gray-700">Total</td>
                <td className="px-4 py-3 text-end font-mono">{formatCurrency(tbTotalDebit)}</td>
                <td className="px-4 py-3 text-end font-mono">{formatCurrency(tbTotalCredit)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* P&L */}
      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">{t("profitLoss")}</h2>
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {/* Revenue */}
          <div className="px-4 py-2 bg-green-50 border-b border-gray-100">
            <p className="text-xs font-semibold text-green-700 uppercase">Revenue</p>
          </div>
          {pl.revenues.map((acc) => (
            <div key={acc.id} className="px-4 py-2.5 flex justify-between border-b border-gray-50 text-sm">
              <span className="text-gray-700">{acc.nameEn}</span>
              <span className="font-mono text-gray-900">{formatCurrency(acc.amount)}</span>
            </div>
          ))}
          <div className="px-4 py-2.5 flex justify-between border-b border-gray-200 text-sm font-semibold bg-green-50">
            <span>Total Revenue</span>
            <span className="font-mono text-green-700">{formatCurrency(pl.totalRevenue)}</span>
          </div>

          {/* Expenses */}
          <div className="px-4 py-2 bg-red-50 border-b border-gray-100">
            <p className="text-xs font-semibold text-red-700 uppercase">Expenses</p>
          </div>
          {pl.expenses.map((acc) => (
            <div key={acc.id} className="px-4 py-2.5 flex justify-between border-b border-gray-50 text-sm">
              <span className="text-gray-700">{acc.nameEn}</span>
              <span className="font-mono text-gray-900">{formatCurrency(acc.amount)}</span>
            </div>
          ))}
          <div className="px-4 py-2.5 flex justify-between border-b border-gray-200 text-sm font-semibold bg-red-50">
            <span>Total Expenses</span>
            <span className="font-mono text-red-700">{formatCurrency(pl.totalExpenses)}</span>
          </div>

          {/* Net Income */}
          <div
            className={`px-4 py-3 flex justify-between text-base font-bold ${
              pl.netIncome >= 0 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
            }`}
          >
            <span>{t("netIncome")}</span>
            <span className="font-mono">{formatCurrency(pl.netIncome)}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
