import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const org = await db.organization.findUnique({
    where: { id: session.user.organizationId },
  });

  return NextResponse.json(org);
}

export async function PUT(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  const org = await db.organization.update({
    where: { id: session.user.organizationId },
    data: {
      nameEn: body.nameEn,
      nameAr: body.nameAr,
      vatNumber: body.vatNumber,
      crNumber: body.crNumber,
      address: body.address || null,
      addressAr: body.addressAr || null,
      phone: body.phone || null,
      email: body.email || null,
    },
  });

  return NextResponse.json(org);
}
