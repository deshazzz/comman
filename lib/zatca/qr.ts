/**
 * ZATCA Phase 1 QR Code — TLV (Tag-Length-Value) encoding
 * Tags:
 *   1 = Seller name
 *   2 = VAT registration number
 *   3 = Timestamp (ISO 8601)
 *   4 = Invoice total (with VAT)
 *   5 = VAT amount
 */

function encodeTLV(tag: number, value: string): Buffer {
  const valueBuffer = Buffer.from(value, "utf8");
  const tagBuffer = Buffer.from([tag]);
  const lengthBuffer = Buffer.from([valueBuffer.length]);
  return Buffer.concat([tagBuffer, lengthBuffer, valueBuffer]);
}

export function generateZatcaQrData(params: {
  sellerName: string;
  vatNumber: string;
  timestamp: string;
  totalWithVat: string;
  vatAmount: string;
}): string {
  const tlv = Buffer.concat([
    encodeTLV(1, params.sellerName),
    encodeTLV(2, params.vatNumber),
    encodeTLV(3, params.timestamp),
    encodeTLV(4, params.totalWithVat),
    encodeTLV(5, params.vatAmount),
  ]);
  return tlv.toString("base64");
}

export async function generateQrCodeDataUrl(qrData: string): Promise<string> {
  const QRCode = (await import("qrcode")).default;
  return QRCode.toDataURL(qrData, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 200,
  });
}
