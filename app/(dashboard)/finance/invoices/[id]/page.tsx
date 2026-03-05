import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { formatCurrency, formatDate } from "@/lib/utils";
import { FinalizeButton } from "./FinalizeButton";
import { CheckCircle, Download } from "lucide-react";

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  const t = await getTranslations("invoices");
  const tCommon = await getTranslations("common");

  const invoice = await db.invoice.findFirst({
    where: { id, organizationId: session!.user.organizationId },
    include: { customer: true, items: true, organization: true },
  });

  if (!invoice) notFound();

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {t("number")} {invoice.serialNumber}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {invoice.invoiceType === "STANDARD" ? t("standard") : t("simplified")} •{" "}
            {formatDate(invoice.issueDate)}
          </p>
          {invoice.status === "FINALIZED" && (
            <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5" />
              {t("zatcaCompliant")}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {invoice.status === "DRAFT" && (
            <FinalizeButton invoiceId={invoice.id} />
          )}
          {invoice.status === "FINALIZED" && (
            <>
              <a
                href={`/api/invoices/${invoice.id}/pdf`}
                target="_blank"
                className="inline-flex items-center gap-1.5 border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-medium px-4 py-2 rounded-lg transition"
              >
                <Download className="w-4 h-4" />
                {t("downloadPdf")}
              </a>
              <a
                href={`/api/invoices/${invoice.id}/xml`}
                download={`invoice-${invoice.serialNumber}.xml`}
                className="inline-flex items-center gap-1.5 border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-medium px-4 py-2 rounded-lg transition"
              >
                {t("downloadXml")}
              </a>
            </>
          )}
        </div>
      </div>

      {/* Parties */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 grid grid-cols-2 gap-6">
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase mb-2">From</p>
          <p className="font-semibold text-gray-900">{invoice.organization.nameEn}</p>
          <p className="text-sm text-gray-500">{invoice.organization.nameAr}</p>
          <p className="text-sm text-gray-500">VAT: {invoice.organization.vatNumber}</p>
          <p className="text-sm text-gray-500">CR: {invoice.organization.crNumber}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase mb-2">Bill To</p>
          <p className="font-semibold text-gray-900">{invoice.customer.nameEn}</p>
          <p className="text-sm text-gray-500">{invoice.customer.nameAr}</p>
          {invoice.customer.vatNumber && (
            <p className="text-sm text-gray-500">VAT: {invoice.customer.vatNumber}</p>
          )}
        </div>
      </div>

      {/* Line Items */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-start font-medium text-gray-500">{t("description")}</th>
              <th className="px-4 py-3 text-end font-medium text-gray-500">{t("quantity")}</th>
              <th className="px-4 py-3 text-end font-medium text-gray-500">{t("unitPrice")}</th>
              <th className="px-4 py-3 text-end font-medium text-gray-500">{t("vatRate")}</th>
              <th className="px-4 py-3 text-end font-medium text-gray-500">{t("vatAmount")}</th>
              <th className="px-4 py-3 text-end font-medium text-gray-500">{t("lineTotal")}</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item) => (
              <tr key={item.id} className="border-b border-gray-100 last:border-0">
                <td className="px-4 py-3">
                  <p className="text-gray-900">{item.descriptionEn}</p>
                  {item.descriptionAr && (
                    <p className="text-gray-500 text-xs" dir="rtl">{item.descriptionAr}</p>
                  )}
                </td>
                <td className="px-4 py-3 text-end text-gray-700">{Number(item.quantity)}</td>
                <td className="px-4 py-3 text-end text-gray-700">{formatCurrency(Number(item.unitPrice))}</td>
                <td className="px-4 py-3 text-end text-gray-700">{Number(item.vatRate)}%</td>
                <td className="px-4 py-3 text-end text-gray-700">{formatCurrency(Number(item.vatAmount))}</td>
                <td className="px-4 py-3 text-end font-medium text-gray-900">{formatCurrency(Number(item.lineTotal))}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="px-4 py-4 border-t border-gray-200 bg-gray-50">
          <div className="max-w-xs ms-auto space-y-1.5 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>{tCommon("subtotal")}</span>
              <span>{formatCurrency(Number(invoice.subtotal))}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>{tCommon("vat")}</span>
              <span>{formatCurrency(Number(invoice.vatAmount))}</span>
            </div>
            <div className="flex justify-between font-bold text-gray-900 text-base border-t border-gray-300 pt-2">
              <span>{tCommon("total")}</span>
              <span>{formatCurrency(Number(invoice.total))}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ZATCA QR */}
      {invoice.qrCode && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 flex items-center gap-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/api/invoices/${invoice.id}/qr`}
            alt="ZATCA QR Code"
            width={120}
            height={120}
          />
          <div>
            <p className="font-semibold text-gray-900">ZATCA Phase 1 QR Code</p>
            <p className="text-sm text-gray-500">
              This QR code is TLV-encoded and ZATCA compliant.
            </p>
            <p className="text-xs font-mono text-gray-400 mt-1 break-all max-w-sm">
              {invoice.qrCode.slice(0, 60)}...
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
