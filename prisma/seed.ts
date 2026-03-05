import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function main() {
  console.log("🌱 Seeding Saudi Zoho database...");

  // Organization
  const org = await db.organization.upsert({
    where: { vatNumber: "300000000000003" },
    update: {},
    create: {
      nameEn: "Saudi Zoho Demo Company",
      nameAr: "شركة سعودي زوهو التجريبية",
      vatNumber: "300000000000003",
      crNumber: "1010000001",
      address: "King Fahd Road, Riyadh, Saudi Arabia",
      addressAr: "طريق الملك فهد، الرياض، المملكة العربية السعودية",
      phone: "+966-11-0000000",
      email: "info@saudizoho.sa",
    },
  });

  console.log("✅ Organization created:", org.nameEn);

  // Admin user
  const hashedPassword = await bcrypt.hash("Admin@123456", 12);

  const admin = await db.user.upsert({
    where: { email: "admin@saudizoho.sa" },
    update: {},
    create: {
      name: "System Administrator",
      email: "admin@saudizoho.sa",
      password: hashedPassword,
      role: "ADMIN",
      locale: "en",
      organizationId: org.id,
    },
  });

  console.log("✅ Admin user created:", admin.email);
  console.log("   Password: Admin@123456");

  // Departments
  const deptFinance = await db.department.upsert({
    where: { id: "dept-finance" },
    update: {},
    create: {
      id: "dept-finance",
      nameEn: "Finance",
      nameAr: "المالية",
      organizationId: org.id,
    },
  });

  const deptHR = await db.department.upsert({
    where: { id: "dept-hr" },
    update: {},
    create: {
      id: "dept-hr",
      nameEn: "Human Resources",
      nameAr: "الموارد البشرية",
      organizationId: org.id,
    },
  });

  const deptIT = await db.department.upsert({
    where: { id: "dept-it" },
    update: {},
    create: {
      id: "dept-it",
      nameEn: "Information Technology",
      nameAr: "تقنية المعلومات",
      organizationId: org.id,
    },
  });

  console.log("✅ Departments created");

  // Chart of Accounts (Standard Saudi COA)
  const accounts = [
    // Assets
    { code: "1000", nameEn: "Assets", nameAr: "الأصول", type: "ASSET" as const },
    { code: "1100", nameEn: "Cash and Bank", nameAr: "النقد والبنك", type: "ASSET" as const },
    { code: "1200", nameEn: "Accounts Receivable", nameAr: "الذمم المدينة", type: "ASSET" as const },
    { code: "1300", nameEn: "Inventory", nameAr: "المخزون", type: "ASSET" as const },
    { code: "1400", nameEn: "Prepaid Expenses", nameAr: "المصروفات المدفوعة مقدماً", type: "ASSET" as const },
    { code: "1500", nameEn: "Fixed Assets", nameAr: "الأصول الثابتة", type: "ASSET" as const },
    // Liabilities
    { code: "2000", nameEn: "Liabilities", nameAr: "الخصوم", type: "LIABILITY" as const },
    { code: "2100", nameEn: "Accounts Payable", nameAr: "الذمم الدائنة", type: "LIABILITY" as const },
    { code: "2200", nameEn: "VAT Payable", nameAr: "ضريبة القيمة المضافة المستحقة", type: "LIABILITY" as const },
    { code: "2300", nameEn: "GOSI Payable", nameAr: "التأمينات الاجتماعية المستحقة", type: "LIABILITY" as const },
    { code: "2400", nameEn: "Salaries Payable", nameAr: "الرواتب المستحقة", type: "LIABILITY" as const },
    // Equity
    { code: "3000", nameEn: "Owner Equity", nameAr: "حقوق الملكية", type: "EQUITY" as const },
    { code: "3100", nameEn: "Paid-up Capital", nameAr: "رأس المال المدفوع", type: "EQUITY" as const },
    { code: "3200", nameEn: "Retained Earnings", nameAr: "الأرباح المبقاة", type: "EQUITY" as const },
    // Revenue
    { code: "4000", nameEn: "Revenue", nameAr: "الإيرادات", type: "REVENUE" as const },
    { code: "4100", nameEn: "Sales Revenue", nameAr: "إيرادات المبيعات", type: "REVENUE" as const },
    { code: "4200", nameEn: "Service Revenue", nameAr: "إيرادات الخدمات", type: "REVENUE" as const },
    // Expenses
    { code: "5000", nameEn: "Expenses", nameAr: "المصروفات", type: "EXPENSE" as const },
    { code: "5100", nameEn: "Salaries Expense", nameAr: "مصروف الرواتب", type: "EXPENSE" as const },
    { code: "5200", nameEn: "GOSI Expense", nameAr: "مصروف التأمينات الاجتماعية", type: "EXPENSE" as const },
    { code: "5300", nameEn: "Rent Expense", nameAr: "مصروف الإيجار", type: "EXPENSE" as const },
    { code: "5400", nameEn: "Utilities Expense", nameAr: "مصروف المرافق", type: "EXPENSE" as const },
    { code: "5500", nameEn: "General & Admin Expense", nameAr: "المصروفات العمومية والإدارية", type: "EXPENSE" as const },
    { code: "5600", nameEn: "Cost of Sales", nameAr: "تكلفة المبيعات", type: "EXPENSE" as const },
  ];

  for (const acc of accounts) {
    await db.chartOfAccount.upsert({
      where: { code_organizationId: { code: acc.code, organizationId: org.id } },
      update: {},
      create: { ...acc, organizationId: org.id },
    });
  }

  console.log("✅ Chart of Accounts seeded (24 accounts)");

  // Demo customer
  await db.customer.upsert({
    where: { id: "customer-demo-1" },
    update: {},
    create: {
      id: "customer-demo-1",
      nameEn: "Al Rajhi Trading Co.",
      nameAr: "شركة الراجحي للتجارة",
      vatNumber: "300000000100003",
      crNumber: "1010123456",
      email: "finance@alrajhi-trading.sa",
      phone: "+966-11-1234567",
      address: "Olaya District, Riyadh",
      organizationId: org.id,
    },
  });

  console.log("✅ Demo customer created");

  // Demo employee
  await db.employee.upsert({
    where: { id: "emp-demo-1" },
    update: {},
    create: {
      id: "emp-demo-1",
      nameEn: "Mohammed Al-Qahtani",
      nameAr: "محمد القحطاني",
      nationalId: "1234567890",
      jobTitleEn: "Finance Manager",
      jobTitleAr: "مدير المالية",
      departmentId: deptFinance.id,
      employmentType: "FULL_TIME",
      hireDate: new Date("2022-01-15"),
      salary: 15000,
      gosiNumber: "GOSI-001",
      organizationId: org.id,
    },
  });

  console.log("✅ Demo employee created");

  console.log("\n🎉 Seeding complete!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  Login: admin@saudizoho.sa");
  console.log("  Password: Admin@123456");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect());
