import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Match employee by email
  const employee = await db.employee.findFirst({
    where: {
      email: session.user.email,
      organizationId: session.user.organizationId,
    },
    include: {
      department: { select: { nameEn: true, nameAr: true } },
    },
  });

  if (!employee) return NextResponse.json(null);

  return NextResponse.json(employee);
}
