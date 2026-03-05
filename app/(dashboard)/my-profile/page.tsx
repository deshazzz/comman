"use client";

import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { User, CalendarCheck, CalendarOff, Building2 } from "lucide-react";

interface EmployeeProfile {
  id: string;
  nameEn: string;
  nameAr: string;
  jobTitleEn: string | null;
  nationalId: string | null;
  iqama: string | null;
  hireDate: string;
  salary: number;
  gosiNumber: string | null;
  employmentType: string;
  isActive: boolean;
  department: { nameEn: string; nameAr: string } | null;
}

interface AttendanceRecord {
  id: string;
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  status: string;
}

interface LeaveRecord {
  id: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  days: number;
  status: string;
  reason: string | null;
}

export default function MyProfilePage() {
  const { data: session } = useSession();
  const t = useTranslations("employees");
  const tLeave = useTranslations("leave");
  const tAttendance = useTranslations("attendance");
  const tCommon = useTranslations("common");

  const [profile, setProfile] = useState<EmployeeProfile | null>(null);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [pRes, aRes, lRes] = await Promise.all([
        fetch("/api/my-profile"),
        fetch("/api/my-attendance"),
        fetch("/api/my-leave"),
      ]);
      if (pRes.ok) setProfile(await pRes.json());
      if (aRes.ok) setAttendance(await aRes.json());
      if (lRes.ok) setLeaves(await lRes.json());
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        {tCommon("loading")}
      </div>
    );
  }

  const statusColor = (status: string) => {
    if (status === "APPROVED" || status === "PRESENT") return "bg-green-100 text-green-700";
    if (status === "REJECTED" || status === "ABSENT") return "bg-red-100 text-red-700";
    if (status === "PENDING") return "bg-yellow-100 text-yellow-700";
    return "bg-gray-100 text-gray-600";
  };

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">
        {session?.user?.name}
      </h1>

      {/* Profile Card */}
      {profile ? (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-primary-700" />
            </div>
            <div>
              <p className="text-lg font-semibold text-gray-900">{profile.nameEn}</p>
              <p className="text-sm text-gray-500 font-arabic" dir="rtl">{profile.nameAr}</p>
              {profile.jobTitleEn && (
                <p className="text-sm text-primary-700 mt-0.5">{profile.jobTitleEn}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            {profile.department && (
              <div className="flex items-center gap-2 text-gray-600">
                <Building2 className="w-4 h-4 text-gray-400" />
                <span>{profile.department.nameEn}</span>
              </div>
            )}
            <div>
              <span className="text-gray-400">{t("employmentType")}: </span>
              <span className="text-gray-700">{profile.employmentType}</span>
            </div>
            <div>
              <span className="text-gray-400">{t("hireDate")}: </span>
              <span className="text-gray-700">{profile.hireDate.slice(0, 10)}</span>
            </div>
            {profile.nationalId && (
              <div>
                <span className="text-gray-400">{t("nationalId")}: </span>
                <span className="text-gray-700">{profile.nationalId}</span>
              </div>
            )}
            {profile.iqama && (
              <div>
                <span className="text-gray-400">{t("iqama")}: </span>
                <span className="text-gray-700">{profile.iqama}</span>
              </div>
            )}
            {profile.gosiNumber && (
              <div>
                <span className="text-gray-400">{t("gosiNumber")}: </span>
                <span className="text-gray-700">{profile.gosiNumber}</span>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 text-sm px-4 py-3 rounded-lg">
          No employee profile linked to your account yet. Please contact HR.
        </div>
      )}

      {/* Recent Attendance */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <CalendarCheck className="w-5 h-5 text-primary-700" />
          <h2 className="text-base font-semibold text-gray-900">{tAttendance("title")}</h2>
        </div>

        {attendance.length === 0 ? (
          <p className="text-sm text-gray-400">{tCommon("noResults")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-2 pr-4 font-medium text-gray-500">{tAttendance("date")}</th>
                  <th className="text-left py-2 pr-4 font-medium text-gray-500">{tAttendance("checkIn")}</th>
                  <th className="text-left py-2 pr-4 font-medium text-gray-500">{tAttendance("checkOut")}</th>
                  <th className="text-left py-2 font-medium text-gray-500">{tAttendance("status")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {attendance.slice(0, 10).map((r) => (
                  <tr key={r.id}>
                    <td className="py-2 pr-4 text-gray-700">{r.date.slice(0, 10)}</td>
                    <td className="py-2 pr-4 text-gray-600">{r.checkIn ? new Date(r.checkIn).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—"}</td>
                    <td className="py-2 pr-4 text-gray-600">{r.checkOut ? new Date(r.checkOut).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—"}</td>
                    <td className="py-2">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColor(r.status)}`}>
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Leave Requests */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <CalendarOff className="w-5 h-5 text-primary-700" />
          <h2 className="text-base font-semibold text-gray-900">{tLeave("title")}</h2>
        </div>

        {leaves.length === 0 ? (
          <p className="text-sm text-gray-400">{tCommon("noResults")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-2 pr-4 font-medium text-gray-500">{tLeave("type")}</th>
                  <th className="text-left py-2 pr-4 font-medium text-gray-500">{tLeave("startDate")}</th>
                  <th className="text-left py-2 pr-4 font-medium text-gray-500">{tLeave("endDate")}</th>
                  <th className="text-left py-2 pr-4 font-medium text-gray-500">{tLeave("days")}</th>
                  <th className="text-left py-2 font-medium text-gray-500">{tLeave("status")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {leaves.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2 pr-4 text-gray-700">{l.leaveType}</td>
                    <td className="py-2 pr-4 text-gray-600">{l.startDate.slice(0, 10)}</td>
                    <td className="py-2 pr-4 text-gray-600">{l.endDate.slice(0, 10)}</td>
                    <td className="py-2 pr-4 text-gray-600">{l.days}</td>
                    <td className="py-2">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColor(l.status)}`}>
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
