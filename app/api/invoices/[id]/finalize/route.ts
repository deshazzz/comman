import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";
import { buildZatcaXml, hashXml } from "@/lib/zatca/xml";
import { generateZatcaQrData } from "@/lib/zatca/qr";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const invoice = await db.invoice.findFirst({
    where: { id, organizationId: session.user.organizationId },
    include: { customer: true, items: true, organization: true },
  });

  if (!invoice) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (invoice.status !== "DRAFT") {
    return NextResponse.json({ error: "Invoice is not in draft" }, { status: 400 });
  }

  // Build ZATCA XML
  const xml = buildZatcaXml({
    serialNumber: invoice.serialNumber,
    invoiceType: invoice.invoiceType,
    issueDate: invoice.issueDate,
    supplyDate: invoice.supplyDate ?? undefined,
    seller: {
      nameEn: invoice.organization.nameEn,
      nameAr: invoice.organization.nameAr,
      vatNumber: invoice.organization.vatNumber,
      crNumber: invoice.organization.crNumber,
      address: invoice.organization.address ?? "",
    },
    buyer: {
      nameEn: invoice.customer.nameEn,
      nameAr: invoice.customer.nameAr,
      vatNumber: invoice.customer.vatNumber ?? undefined,
      address: invoice.customer.address ?? undefined,
    },
    items: invoice.items.map((item) => ({
      descriptionEn: item.descriptionEn,
      quantity: Number(item.quantity),
      unitPrice: Number(item.unitPrice),
      vatRate: Number(item.vatRate),
      lineTotal: Number(item.lineTotal),
      vatAmount: Number(item.vatAmount),
    })),
    subtotal: Number(invoice.subtotal),
    vatAmount: Number(invoice.vatAmount),
    total: Number(invoice.total),
  });

  const xmlHash = hashXml(xml);

  // Generate ZATCA QR (TLV encoded)
  const qrData = generateZatcaQrData({
    sellerName: invoice.organization.nameEn,
    vatNumber: invoice.organization.vatNumber,
    timestamp: invoice.issueDate.toISOString(),
    totalWithVat: Number(invoice.total).toFixed(2),
    vatAmount: Number(invoice.vatAmount).toFixed(2),
  });

  await db.invoice.update({
    where: { id },
    data: {
      status: "FINALIZED",
      xmlHash,
      qrCode: qrData,
    },
  });

  return NextResponse.json({ success: true, xmlHash, qrCode: qrData });
}
