"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Plus, X, Trash2 } from "lucide-react";

interface Account {
  id: string;
  code: string;
  nameEn: string;
  type: string;
}

interface JournalLine {
  accountId: string;
  side: "debit" | "credit";
  amount: number;
}

export function NewJournalDialog() {
  const t = useTranslations("journal");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [description, setDescription] = useState("");
  const [reference, setReference] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [lines, setLines] = useState<JournalLine[]>([
    { accountId: "", side: "debit", amount: 0 },
    { accountId: "", side: "credit", amount: 0 },
  ]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) fetch("/api/accounts").then((r) => r.json()).then(setAccounts);
  }, [open]);

  function updateLine(index: number, field: keyof JournalLine, value: string | number) {
    setLines((prev) => prev.map((l, i) => (i === index ? { ...l, [field]: value } : l)));
  }

  const totalDebit = lines.filter((l) => l.side === "debit").reduce((s, l) => s + l.amount, 0);
  const totalCredit = lines.filter((l) => l.side === "credit").reduce((s, l) => s + l.amount, 0);
  const isBalanced = Math.abs(totalDebit - totalCredit) < 0.01;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isBalanced) return;
    setLoading(true);
    await fetch("/api/journal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description, reference, date, lines }),
    });
    setLoading(false);
    setOpen(false);
    router.refresh();
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 bg-primary-900 hover:bg-primary-800 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
      >
        <Plus className="w-4 h-4" />
        {t("new")}
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{t("new")}</h2>
          <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">{t("description")}</label>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t("date")}</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t("reference")}</label>
              <input
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-3 py-2 text-start font-medium text-gray-500">{t("account")}</th>
                  <th className="px-3 py-2 text-start font-medium text-gray-500">Side</th>
                  <th className="px-3 py-2 text-start font-medium text-gray-500">Amount</th>
                  <th className="px-3 py-2 w-8" />
                </tr>
              </thead>
              <tbody>
                {lines.map((line, index) => (
                  <tr key={index} className="border-b border-gray-50 last:border-0">
                    <td className="px-3 py-2">
                      <select
                        value={line.accountId}
                        onChange={(e) => updateLine(index, "accountId", e.target.value)}
                        required
                        className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                      >
                        <option value="">Select...</option>
                        {accounts.map((a) => (
                          <option key={a.id} value={a.id}>{a.code} — {a.nameEn}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <select
                        value={line.side}
                        onChange={(e) => updateLine(index, "side", e.target.value)}
                        className="px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none"
                      >
                        <option value="debit">Dr</option>
                        <option value="credit">Cr</option>
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={line.amount}
                        onChange={(e) => updateLine(index, "amount", parseFloat(e.target.value) || 0)}
                        required
                        className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </td>
                    <td className="px-3 py-2">
                      {lines.length > 2 && (
                        <button
                          type="button"
                          onClick={() => setLines((p) => p.filter((_, i) => i !== index))}
                          className="text-red-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-gray-50 border-t border-gray-200">
                <tr>
                  <td colSpan={2} className="px-3 py-2 text-sm font-medium text-gray-500">Total</td>
                  <td className="px-3 py-2">
                    <div className="text-sm font-mono">
                      <span className={isBalanced ? "text-green-600" : "text-red-600"}>
                        Dr: {totalDebit.toFixed(2)} | Cr: {totalCredit.toFixed(2)}
                      </span>
                    </div>
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>

          {!isBalanced && (
            <p className="text-xs text-red-600">{t("balance")}</p>
          )}

          <button
            type="button"
            onClick={() =>
              setLines((p) => [...p, { accountId: "", side: "debit", amount: 0 }])
            }
            className="inline-flex items-center gap-1.5 text-sm text-primary-700"
          >
            <Plus className="w-4 h-4" />
            Add line
          </button>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading || !isBalanced}
              className="flex-1 bg-primary-900 hover:bg-primary-800 text-white text-sm font-medium py-2 rounded-lg disabled:opacity-60"
            >
              {loading ? tCommon("loading") : tCommon("save")}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex-1 border border-gray-300 text-gray-700 text-sm font-medium py-2 rounded-lg hover:bg-gray-50"
            >
              {tCommon("cancel")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
