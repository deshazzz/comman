import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";
import { generateQrCodeDataUrl } from "@/lib/zatca/qr";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const invoice = await db.invoice.findFirst({
    where: { id, organizationId: session.user.organizationId, status: "FINALIZED" },
  });

  if (!invoice || !invoice.qrCode) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const dataUrl = await generateQrCodeDataUrl(invoice.qrCode);
  const base64Data = dataUrl.replace(/^data:image\/png;base64,/, "");
  const buffer = Buffer.from(base64Data, "base64");

  return new Response(buffer, {
    headers: { "Content-Type": "image/png" },
  });
}
