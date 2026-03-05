import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const invoices = await db.invoice.findMany({
    where: { organizationId: session.user.organizationId },
    include: { customer: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(invoices);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { customerId, invoiceType, issueDate, notes, items } = body;

  if (!customerId || !items?.length) {
    return NextResponse.json({ error: "Customer and items are required" }, { status: 400 });
  }

  // Generate serial number
  const count = await db.invoice.count({
    where: { organizationId: session.user.organizationId },
  });
  const serialNumber = `INV-${String(count + 1).padStart(5, "0")}`;

  // Calculate totals
  const computedItems = items.map((item: any) => {
    const lineTotal = item.quantity * item.unitPrice;
    const vatAmount = lineTotal * (item.vatRate / 100);
    return { ...item, lineTotal, vatAmount };
  });

  const subtotal = computedItems.reduce((s: number, i: any) => s + i.lineTotal, 0);
  const vatAmount = computedItems.reduce((s: number, i: any) => s + i.vatAmount, 0);
  const total = subtotal + vatAmount;

  const invoice = await db.invoice.create({
    data: {
      serialNumber,
      invoiceType,
      issueDate: new Date(issueDate),
      notes,
      customerId,
      organizationId: session.user.organizationId,
      subtotal,
      vatAmount,
      total,
      vatRate: 15,
      items: {
        create: computedItems.map((item: any) => ({
          descriptionEn: item.descriptionEn,
          descriptionAr: item.descriptionAr,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          vatRate: item.vatRate,
          lineTotal: item.lineTotal,
          vatAmount: item.vatAmount,
        })),
      },
    },
  });

  return NextResponse.json({ id: invoice.id }, { status: 201 });
}
