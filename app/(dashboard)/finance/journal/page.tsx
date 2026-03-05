import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import { formatDate } from "@/lib/utils";
import { NewJournalDialog } from "./NewJournalDialog";

export default async function JournalPage() {
  const session = await auth();
  const t = await getTranslations("journal");

  const entries = await db.journalEntry.findMany({
    where: { organizationId: session!.user.organizationId },
    include: {
      lines: {
        include: {
          debitAccount: true,
          creditAccount: true,
        },
      },
    },
    orderBy: { date: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t("title")}</h1>
        <NewJournalDialog />
      </div>

      <div className="space-y-4">
        {entries.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">
            No journal entries yet.
          </div>
        ) : (
          entries.map((entry) => {
            const totalDebit = entry.lines.reduce(
              (s, l) => s + (l.debitAccountId ? Number(l.amount) : 0),
              0
            );
            const totalCredit = entry.lines.reduce(
              (s, l) => s + (l.creditAccountId ? Number(l.amount) : 0),
              0
            );
            return (
              <div key={entry.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{entry.description}</p>
                    {entry.reference && (
                      <p className="text-xs text-gray-400">{t("reference")}: {entry.reference}</p>
                    )}
                  </div>
                  <p className="text-sm text-gray-500">{formatDate(entry.date)}</p>
                </div>
                <table className="w-full text-sm">
                  <thead className="border-b border-gray-100 bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-start font-medium text-gray-500">{t("account")}</th>
                      <th className="px-4 py-2 text-end font-medium text-gray-500">{t("debit")}</th>
                      <th className="px-4 py-2 text-end font-medium text-gray-500">{t("credit")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entry.lines.map((line) => (
                      <tr key={line.id} className="border-b border-gray-50 last:border-0">
                        <td className="px-4 py-2 text-gray-700">
                          {line.debitAccount?.nameEn ?? line.creditAccount?.nameEn ?? "—"}
                        </td>
                        <td className="px-4 py-2 text-end text-gray-900 font-mono">
                          {line.debitAccountId ? Number(line.amount).toFixed(2) : ""}
                        </td>
                        <td className="px-4 py-2 text-end text-gray-900 font-mono">
                          {line.creditAccountId ? Number(line.amount).toFixed(2) : ""}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-gray-50 font-medium">
                      <td className="px-4 py-2 text-gray-500 text-xs uppercase">Total</td>
                      <td className="px-4 py-2 text-end font-mono">{totalDebit.toFixed(2)}</td>
                      <td className="px-4 py-2 text-end font-mono">{totalCredit.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
