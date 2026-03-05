"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Plus, Trash2 } from "lucide-react";

interface Customer {
  id: string;
  nameEn: string;
  nameAr: string;
}

interface LineItem {
  descriptionEn: string;
  descriptionAr: string;
  quantity: number;
  unitPrice: number;
  vatRate: number;
}

function calcLine(item: LineItem) {
  const lineTotal = item.quantity * item.unitPrice;
  const vatAmount = lineTotal * (item.vatRate / 100);
  return { lineTotal, vatAmount };
}

export default function NewInvoicePage() {
  const t = useTranslations("invoices");
  const tCommon = useTranslations("common");
  const router = useRouter();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerId, setCustomerId] = useState("");
  const [invoiceType, setInvoiceType] = useState<"STANDARD" | "SIMPLIFIED">("STANDARD");
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<LineItem[]>([
    { descriptionEn: "", descriptionAr: "", quantity: 1, unitPrice: 0, vatRate: 15 },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/customers").then((r) => r.json()).then(setCustomers);
  }, []);

  function updateItem(index: number, field: keyof LineItem, value: string | number) {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  }

  function addItem() {
    setItems((prev) => [
      ...prev,
      { descriptionEn: "", descriptionAr: "", quantity: 1, unitPrice: 0, vatRate: 15 },
    ]);
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  const subtotal = items.reduce((sum, item) => sum + calcLine(item).lineTotal, 0);
  const vatTotal = items.reduce((sum, item) => sum + calcLine(item).vatAmount, 0);
  const total = subtotal + vatTotal;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId,
          invoiceType,
          issueDate,
          notes,
          items,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Failed to create invoice");
      }

      const { id } = await res.json();
      router.push(`/finance/invoices/${id}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{t("new")}</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {t("customer")} *
            </label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              required
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Select customer...</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {t("type")} *
            </label>
            <select
              value={invoiceType}
              onChange={(e) => setInvoiceType(e.target.value as any)}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="STANDARD">{t("standard")}</option>
              <option value="SIMPLIFIED">{t("simplified")}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {t("issueDate")} *
            </label>
            <input
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              required
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {t("notes")}
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        {/* Line Items */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">{t("lineItems")}</h2>

          {/* Column headers */}
          <div className="grid grid-cols-12 gap-2 mb-1 px-1">
            <div className="col-span-3 text-xs font-medium text-gray-500">{t("description")} (EN)</div>
            <div className="col-span-2 text-xs font-medium text-gray-500">{t("description")} (AR)</div>
            <div className="col-span-2 text-xs font-medium text-gray-500">{t("quantity")}</div>
            <div className="col-span-2 text-xs font-medium text-gray-500">{t("unitPrice")}</div>
            <div className="col-span-1 text-xs font-medium text-gray-500">{t("vatRate")}</div>
            <div className="col-span-1 text-xs font-medium text-gray-500">{t("lineTotal")}</div>
            <div className="col-span-1" />
          </div>

          <div className="space-y-2">
            {items.map((item, index) => {
              const { lineTotal, vatAmount } = calcLine(item);
              return (
                <div key={index} className="grid grid-cols-12 gap-2 items-center">
                  <div className="col-span-3">
                    <input
                      placeholder="Description..."
                      value={item.descriptionEn}
                      onChange={(e) => updateItem(index, "descriptionEn", e.target.value)}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      dir="rtl"
                      placeholder="الوصف..."
                      value={item.descriptionAr}
                      onChange={(e) => updateItem(index, "descriptionAr", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      placeholder="1"
                      value={item.quantity}
                      min="0.0001"
                      step="any"
                      onChange={(e) => updateItem(index, "quantity", parseFloat(e.target.value) || 0)}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      placeholder="0.00"
                      value={item.unitPrice}
                      min="0"
                      step="any"
                      onChange={(e) => updateItem(index, "unitPrice", parseFloat(e.target.value) || 0)}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div className="col-span-1">
                    <input
                      type="number"
                      value={item.vatRate}
                      min="0"
                      max="100"
                      onChange={(e) => updateItem(index, "vatRate", parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div className="col-span-1 flex items-center">
                    <span className="text-sm text-gray-700 font-medium whitespace-nowrap">
                      {lineTotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="col-span-1 flex justify-end">
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="p-2 text-red-400 hover:text-red-600 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={addItem}
            className="mt-4 inline-flex items-center gap-1.5 text-sm text-primary-700 hover:text-primary-900"
          >
            <Plus className="w-4 h-4" />
            {t("addItem")}
          </button>

          {/* Totals */}
          <div className="mt-6 border-t border-gray-100 pt-4 space-y-2 text-sm max-w-xs ms-auto">
            <div className="flex justify-between text-gray-600">
              <span>{t("subtotal")}</span>
              <span>{subtotal.toFixed(2)} SAR</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>{tCommon("vat")} (15%)</span>
              <span>{vatTotal.toFixed(2)} SAR</span>
            </div>
            <div className="flex justify-between font-bold text-gray-900 text-base border-t border-gray-200 pt-2">
              <span>{t("grandTotal")}</span>
              <span>{total.toFixed(2)} SAR</span>
            </div>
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
            className="border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-medium px-6 py-2.5 rounded-lg transition"
          >
            {tCommon("cancel")}
          </button>
        </div>
      </form>
    </div>
  );
}
