"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

export function FinalizeButton({ invoiceId }: { invoiceId: string }) {
  const t = useTranslations("invoices");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleFinalize() {
    if (!confirm("Finalize this invoice? This will generate the ZATCA XML and QR code and cannot be undone.")) return;

    setLoading(true);
    await fetch(`/api/invoices/${invoiceId}/finalize`, { method: "POST" });
    setLoading(false);
    router.refresh();
  }

  return (
    <button
      onClick={handleFinalize}
      disabled={loading}
      className="bg-primary-900 hover:bg-primary-800 text-white text-sm font-medium px-4 py-2 rounded-lg transition disabled:opacity-60"
    >
      {loading ? "Processing..." : t("finalize")}
    </button>
  );
}
