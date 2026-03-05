import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const employee = await db.employee.findFirst({
    where: {
      email: session.user.email,
      organizationId: session.user.organizationId,
    },
    select: { id: true },
  });

  if (!employee) return NextResponse.json([]);

  const records = await db.attendance.findMany({
    where: { employeeId: employee.id },
    orderBy: { date: "desc" },
    take: 30,
  });

  return NextResponse.json(records);
}
