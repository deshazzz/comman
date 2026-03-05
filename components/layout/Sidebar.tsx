"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";
import {
  LayoutDashboard,
  FileText,
  BookOpen,
  BookMarked,
  BarChart3,
  Users,
  Building2,
  CalendarCheck,
  CalendarOff,
  Settings,
  UserCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href?: string;
  icon: React.ReactNode;
  children?: { label: string; href: string }[];
}

export function Sidebar() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = session?.user?.role;
  const isEmployee = role === "EMPLOYEE";
  const [openGroups, setOpenGroups] = useState<string[]>(["finance", "hr"]);

  const allNavItems: NavItem[] = [
    {
      label: t("dashboard"),
      href: "/",
      icon: <LayoutDashboard className="w-5 h-5" />,
    },
    {
      label: t("finance"),
      icon: <BarChart3 className="w-5 h-5" />,
      children: [
        { label: t("invoices"), href: "/finance/invoices" },
        { label: t("accounts"), href: "/finance/accounts" },
        { label: t("journal"), href: "/finance/journal" },
        { label: t("reports"), href: "/finance/reports" },
      ],
    },
    {
      label: t("hr"),
      icon: <Users className="w-5 h-5" />,
      children: [
        { label: t("employees"), href: "/hr/employees" },
        { label: t("departments"), href: "/hr/departments" },
        { label: t("attendance"), href: "/hr/attendance" },
        { label: t("leave"), href: "/hr/leave" },
      ],
    },
    {
      label: t("settings"),
      href: "/settings",
      icon: <Settings className="w-5 h-5" />,
    },
  ];

  const employeeNavItems: NavItem[] = [
    {
      label: t("dashboard"),
      href: "/",
      icon: <LayoutDashboard className="w-5 h-5" />,
    },
    {
      label: t("attendance"),
      href: "/hr/attendance",
      icon: <CalendarCheck className="w-5 h-5" />,
    },
    {
      label: t("leave"),
      href: "/hr/leave",
      icon: <CalendarOff className="w-5 h-5" />,
    },
    {
      label: t("myProfile"),
      href: "/my-profile",
      icon: <UserCircle className="w-5 h-5" />,
    },
  ];

  const navItems = isEmployee ? employeeNavItems : allNavItems;

  function toggleGroup(label: string) {
    setOpenGroups((prev) =>
      prev.includes(label) ? prev.filter((g) => g !== label) : [...prev, label]
    );
  }

  return (
    <aside className="w-64 min-h-screen bg-primary-900 text-white flex flex-col">
      {/* Brand */}
      <div className="px-6 py-5 border-b border-primary-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-white/10 rounded-lg flex items-center justify-center">
            <span className="text-sm font-bold">سز</span>
          </div>
          <div>
            <p className="font-bold text-sm leading-tight">Saudi Zoho</p>
            <p className="text-xs text-primary-200 leading-tight">سعودي زوهو</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          if (item.href) {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition",
                  active
                    ? "bg-white/15 text-white font-medium"
                    : "text-primary-100 hover:bg-white/10"
                )}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          }

          const isOpen = openGroups.includes(item.label);
          const hasActiveChild = item.children?.some((c) =>
            pathname.startsWith(c.href)
          );

          return (
            <div key={item.label}>
              <button
                onClick={() => toggleGroup(item.label)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition",
                  hasActiveChild
                    ? "text-white font-medium"
                    : "text-primary-100 hover:bg-white/10"
                )}
              >
                {item.icon}
                <span className="flex-1 text-start">{item.label}</span>
                {isOpen ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
              {isOpen && (
                <div className="ms-8 mt-1 space-y-1">
                  {item.children?.map((child) => {
                    const active = pathname.startsWith(child.href);
                    return (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={cn(
                          "block px-3 py-2 rounded-lg text-sm transition",
                          active
                            ? "bg-white/15 text-white font-medium"
                            : "text-primary-200 hover:bg-white/10 hover:text-white"
                        )}
                      >
                        {child.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="px-6 py-4 border-t border-primary-800">
        <p className="text-xs text-primary-300">
          ZATCA Phase 1 ✓
        </p>
      </div>
    </aside>
  );
}
