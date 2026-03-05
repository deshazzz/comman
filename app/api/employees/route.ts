import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const employees = await db.employee.findMany({
    where: { organizationId: session.user.organizationId },
    include: { department: true },
    orderBy: { nameEn: "asc" },
  });

  return NextResponse.json(employees);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  const employee = await db.employee.create({
    data: {
      nameEn: body.nameEn,
      nameAr: body.nameAr,
      nationalId: body.nationalId || null,
      iqama: body.iqama || null,
      email: body.email || null,
      phone: body.phone || null,
      jobTitleEn: body.jobTitleEn,
      jobTitleAr: body.jobTitleAr || null,
      departmentId: body.departmentId,
      employmentType: body.employmentType,
      hireDate: new Date(body.hireDate),
      salary: parseFloat(body.salary),
      gosiNumber: body.gosiNumber || null,
      organizationId: session.user.organizationId,
    },
  });

  return NextResponse.json(employee, { status: 201 });
}
