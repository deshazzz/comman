import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";
import { buildZatcaXml } from "@/lib/zatca/xml";

export async function GET(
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
  if (invoice.status !== "FINALIZED") {
    return NextResponse.json({ error: "Invoice must be finalized first" }, { status: 400 });
  }

  const xml = buildZatcaXml({
    serialNumber: invoice.serialNumber,
    invoiceType: invoice.invoiceType,
    issueDate: invoice.issueDate,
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

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml",
      "Content-Disposition": `attachment; filename="invoice-${invoice.serialNumber}.xml"`,
    },
  });
}
