import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const departments = await db.department.findMany({
    where: { organizationId: session.user.organizationId },
    orderBy: { nameEn: "asc" },
  });

  return NextResponse.json(departments);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  const dept = await db.department.create({
    data: {
      nameEn: body.nameEn,
      nameAr: body.nameAr ?? "",
      organizationId: session.user.organizationId,
    },
  });

  return NextResponse.json(dept, { status: 201 });
}
