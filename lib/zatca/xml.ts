/**
 * ZATCA Phase 1 — UBL 2.1 XML Invoice Builder
 */
import { create } from "xmlbuilder2";
import { createHash } from "crypto";

export interface ZatcaInvoiceData {
  serialNumber: string;
  invoiceType: "STANDARD" | "SIMPLIFIED";
  issueDate: Date;
  supplyDate?: Date;
  seller: {
    nameEn: string;
    nameAr: string;
    vatNumber: string;
    crNumber: string;
    address: string;
  };
  buyer: {
    nameEn: string;
    nameAr: string;
    vatNumber?: string;
    address?: string;
  };
  items: {
    descriptionEn: string;
    quantity: number;
    unitPrice: number;
    vatRate: number;
    lineTotal: number;
    vatAmount: number;
  }[];
  subtotal: number;
  vatAmount: number;
  total: number;
}

function formatDate(d: Date): string {
  return d.toISOString().split("T")[0];
}

function formatDateTime(d: Date): string {
  return d.toISOString().replace(".000Z", "Z");
}

export function buildZatcaXml(data: ZatcaInvoiceData): string {
  const invoiceTypeCode = data.invoiceType === "STANDARD" ? "388" : "381";
  const invoiceTypeCodeName =
    data.invoiceType === "STANDARD"
      ? "0100000"  // standard tax invoice
      : "0200000"; // simplified tax invoice

  const doc = create({ version: "1.0", encoding: "UTF-8" })
    .ele("Invoice", {
      xmlns: "urn:oasis:names:specification:ubl:schema:xsd:Invoice-2",
      "xmlns:cac": "urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2",
      "xmlns:cbc": "urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2",
      "xmlns:ext": "urn:oasis:names:specification:ubl:schema:xsd:CommonExtensionComponents-2",
    })
    .ele("cbc:ProfileID").txt("reporting:1.0").up()
    .ele("cbc:ID").txt(data.serialNumber).up()
    .ele("cbc:UUID").txt(data.serialNumber).up()
    .ele("cbc:IssueDate").txt(formatDate(data.issueDate)).up()
    .ele("cbc:IssueTime").txt("00:00:00").up()
    .ele("cbc:InvoiceTypeCode", { name: invoiceTypeCodeName }).txt(invoiceTypeCode).up()
    .ele("cbc:DocumentCurrencyCode").txt("SAR").up()
    .ele("cbc:TaxCurrencyCode").txt("SAR").up();

  // Seller (Accounting Supplier Party)
  const supplier = doc
    .ele("cac:AccountingSupplierParty")
    .ele("cac:Party");

  supplier
    .ele("cac:PartyName")
    .ele("cbc:Name").txt(data.seller.nameEn).up()
    .up();

  supplier
    .ele("cac:PostalAddress")
    .ele("cbc:StreetName").txt(data.seller.address).up()
    .ele("cbc:CityName").txt("Riyadh").up()
    .ele("cac:Country")
    .ele("cbc:IdentificationCode").txt("SA").up()
    .up()
    .up();

  supplier
    .ele("cac:PartyTaxScheme")
    .ele("cbc:CompanyID").txt(data.seller.vatNumber).up()
    .ele("cac:TaxScheme")
    .ele("cbc:ID").txt("VAT").up()
    .up()
    .up();

  supplier
    .ele("cac:PartyLegalEntity")
    .ele("cbc:RegistrationName").txt(data.seller.nameEn).up()
    .up();

  supplier.up().up(); // Party, AccountingSupplierParty

  // Buyer (Accounting Customer Party)
  const customer = doc
    .ele("cac:AccountingCustomerParty")
    .ele("cac:Party");

  customer
    .ele("cac:PartyName")
    .ele("cbc:Name").txt(data.buyer.nameEn).up()
    .up();

  if (data.buyer.vatNumber) {
    customer
      .ele("cac:PartyTaxScheme")
      .ele("cbc:CompanyID").txt(data.buyer.vatNumber).up()
      .ele("cac:TaxScheme")
      .ele("cbc:ID").txt("VAT").up()
      .up()
      .up();
  }

  customer.up().up(); // Party, AccountingCustomerParty

  // Tax total
  doc
    .ele("cac:TaxTotal")
    .ele("cbc:TaxAmount", { currencyID: "SAR" }).txt(data.vatAmount.toFixed(2)).up()
    .ele("cac:TaxSubtotal")
    .ele("cbc:TaxableAmount", { currencyID: "SAR" }).txt(data.subtotal.toFixed(2)).up()
    .ele("cbc:TaxAmount", { currencyID: "SAR" }).txt(data.vatAmount.toFixed(2)).up()
    .ele("cac:TaxCategory")
    .ele("cbc:ID").txt("S").up()
    .ele("cbc:Percent").txt("15.00").up()
    .ele("cac:TaxScheme")
    .ele("cbc:ID").txt("VAT").up()
    .up()
    .up()
    .up()
    .up();

  // Legal monetary total
  doc
    .ele("cac:LegalMonetaryTotal")
    .ele("cbc:LineExtensionAmount", { currencyID: "SAR" }).txt(data.subtotal.toFixed(2)).up()
    .ele("cbc:TaxExclusiveAmount", { currencyID: "SAR" }).txt(data.subtotal.toFixed(2)).up()
    .ele("cbc:TaxInclusiveAmount", { currencyID: "SAR" }).txt(data.total.toFixed(2)).up()
    .ele("cbc:PayableAmount", { currencyID: "SAR" }).txt(data.total.toFixed(2)).up()
    .up();

  // Invoice lines
  data.items.forEach((item, index) => {
    doc
      .ele("cac:InvoiceLine")
      .ele("cbc:ID").txt(String(index + 1)).up()
      .ele("cbc:InvoicedQuantity", { unitCode: "PCE" }).txt(String(item.quantity)).up()
      .ele("cbc:LineExtensionAmount", { currencyID: "SAR" }).txt(item.lineTotal.toFixed(2)).up()
      .ele("cac:TaxTotal")
      .ele("cbc:TaxAmount", { currencyID: "SAR" }).txt(item.vatAmount.toFixed(2)).up()
      .ele("cbc:RoundingAmount", { currencyID: "SAR" }).txt((item.lineTotal + item.vatAmount).toFixed(2)).up()
      .up()
      .ele("cac:Item")
      .ele("cbc:Name").txt(item.descriptionEn).up()
      .ele("cac:ClassifiedTaxCategory")
      .ele("cbc:ID").txt("S").up()
      .ele("cbc:Percent").txt(String(item.vatRate)).up()
      .ele("cac:TaxScheme")
      .ele("cbc:ID").txt("VAT").up()
      .up()
      .up()
      .up()
      .ele("cac:Price")
      .ele("cbc:PriceAmount", { currencyID: "SAR" }).txt(item.unitPrice.toFixed(2)).up()
      .up()
      .up();
  });

  const xml = doc.end({ prettyPrint: true });
  return xml;
}

export function hashXml(xml: string): string {
  return createHash("sha256").update(xml, "utf8").digest("base64");
}
