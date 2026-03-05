"use client";

import { signOut, useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { LogOut, Globe, User } from "lucide-react";
import { useRouter } from "next/navigation";

export function Topbar() {
  const t = useTranslations("nav");
  const { data: session } = useSession();
  const router = useRouter();

  async function switchLocale(locale: string) {
    // Set locale cookie and refresh
    document.cookie = `locale=${locale}; path=/; max-age=31536000`;
    router.refresh();
    // Toggle dir on html element immediately
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = locale;
  }

  return (
    <header className="h-14 border-b border-gray-200 bg-white flex items-center justify-between px-6">
      <div className="text-sm text-gray-500">
        {session?.user?.organizationNameEn && (
          <span className="font-medium text-gray-700">
            {session.user.organizationNameEn}
          </span>
        )}
      </div>

      <div className="flex items-center gap-3">
        {/* Language switcher */}
        <div className="flex items-center gap-1 border border-gray-200 rounded-lg overflow-hidden text-xs">
          <button
            onClick={() => switchLocale("en")}
            className="px-3 py-1.5 hover:bg-gray-50 flex items-center gap-1 transition"
          >
            <Globe className="w-3.5 h-3.5" />
            EN
          </button>
          <div className="w-px bg-gray-200 h-4" />
          <button
            onClick={() => switchLocale("ar")}
            className="px-3 py-1.5 hover:bg-gray-50 transition"
          >
            عربي
          </button>
        </div>

        {/* User */}
        <div className="flex items-center gap-2 text-sm text-gray-700">
          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-primary-700" />
          </div>
          <span className="hidden md:block">{session?.user?.name}</span>
        </div>

        {/* Sign out */}
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-600 transition"
          title={t("logout")}
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
