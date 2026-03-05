import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const accounts = await db.chartOfAccount.findMany({
    where: { organizationId: session.user.organizationId },
    orderBy: [{ type: "asc" }, { code: "asc" }],
  });

  return NextResponse.json(accounts);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  const account = await db.chartOfAccount.create({
    data: {
      code: body.code,
      nameEn: body.nameEn,
      nameAr: body.nameAr,
      type: body.type,
      parentId: body.parentId ?? null,
      organizationId: session.user.organizationId,
    },
  });

  return NextResponse.json(account, { status: 201 });
}
