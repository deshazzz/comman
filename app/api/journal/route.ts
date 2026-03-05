import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const entries = await db.journalEntry.findMany({
    where: { organizationId: session.user.organizationId },
    include: { lines: { include: { debitAccount: true, creditAccount: true } } },
    orderBy: { date: "desc" },
  });

  return NextResponse.json(entries);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { description, reference, date, lines } = body;

  const entry = await db.journalEntry.create({
    data: {
      description,
      reference,
      date: new Date(date),
      organizationId: session.user.organizationId,
      lines: {
        create: lines.map((l: any) => ({
          debitAccountId: l.side === "debit" ? l.accountId : null,
          creditAccountId: l.side === "credit" ? l.accountId : null,
          amount: l.amount,
        })),
      },
    },
  });

  return NextResponse.json(entry, { status: 201 });
}
