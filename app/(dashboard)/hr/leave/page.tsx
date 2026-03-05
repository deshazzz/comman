import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import { formatDate } from "@/lib/utils";
import { NewLeaveDialog } from "./NewLeaveDialog";

const statusColors: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  APPROVED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
};

const typeLabels: Record<string, string> = {
  ANNUAL: "Annual",
  SICK: "Sick",
  MATERNITY: "Maternity",
  PATERNITY: "Paternity",
  UNPAID: "Unpaid",
  OTHER: "Other",
};

export default async function LeavePage() {
  const session = await auth();
  const t = await getTranslations("leave");

  const requests = await db.leaveRequest.findMany({
    where: { employee: { organizationId: session!.user.organizationId } },
    include: { employee: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t("title")}</h1>
        <NewLeaveDialog />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-start font-medium text-gray-500">Employee</th>
              <th className="px-4 py-3 text-start font-medium text-gray-500">{t("type")}</th>
              <th className="px-4 py-3 text-start font-medium text-gray-500">{t("startDate")}</th>
              <th className="px-4 py-3 text-start font-medium text-gray-500">{t("endDate")}</th>
              <th className="px-4 py-3 text-start font-medium text-gray-500">{t("days")}</th>
              <th className="px-4 py-3 text-start font-medium text-gray-500">{t("status")}</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {requests.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-gray-400">
                  No leave requests yet.
                </td>
              </tr>
            ) : (
              requests.map((req) => (
                <tr key={req.id} className="border-b border-gray-100 last:border-0">
                  <td className="px-4 py-3 font-medium text-gray-900">{req.employee.nameEn}</td>
                  <td className="px-4 py-3 text-gray-600">{typeLabels[req.leaveType] ?? req.leaveType}</td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(req.startDate)}</td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(req.endDate)}</td>
                  <td className="px-4 py-3 text-gray-700">{req.days}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[req.status] ?? ""}`}>
                      {t(req.status.toLowerCase() as any)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-end">
                    {req.status === "PENDING" && (
                      <div className="flex gap-2 justify-end">
                        <ApproveButton id={req.id} action="approve" />
                        <ApproveButton id={req.id} action="reject" />
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ApproveButton({ id, action }: { id: string; action: "approve" | "reject" }) {
  // Server-side form action
  async function handleAction(formData: FormData) {
    "use server";
    const { db } = await import("@/lib/db");
    await db.leaveRequest.update({
      where: { id },
      data: {
        status: action === "approve" ? "APPROVED" : "REJECTED",
        reviewedAt: new Date(),
      },
    });
    const { revalidatePath } = await import("next/cache");
    revalidatePath("/hr/leave");
  }

  return (
    <form action={handleAction}>
      <button
        type="submit"
        className={`text-xs px-2.5 py-1 rounded font-medium transition ${
          action === "approve"
            ? "bg-green-100 text-green-700 hover:bg-green-200"
            : "bg-red-100 text-red-700 hover:bg-red-200"
        }`}
      >
        {action === "approve" ? "Approve" : "Reject"}
      </button>
    </form>
  );
}
