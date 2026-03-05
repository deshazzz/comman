import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const customers = await db.customer.findMany({
    where: { organizationId: session.user.organizationId },
    orderBy: { nameEn: "asc" },
  });

  return NextResponse.json(customers);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  const customer = await db.customer.create({
    data: {
      nameEn: body.nameEn,
      nameAr: body.nameAr ?? "",
      vatNumber: body.vatNumber,
      crNumber: body.crNumber,
      email: body.email,
      phone: body.phone,
      address: body.address,
      organizationId: session.user.organizationId,
    },
  });

  return NextResponse.json(customer, { status: 201 });
}
