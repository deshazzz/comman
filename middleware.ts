import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

const EMPLOYEE_BLOCKED = ["/finance", "/hr/employees", "/hr/departments", "/settings"];

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;
  const isAuthPage = pathname === "/login";
  const isPublicApi = pathname.startsWith("/api/auth");

  if (isPublicApi) return NextResponse.next();

  if (!isLoggedIn && !isAuthPage) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isLoggedIn && isAuthPage) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  const role = (req.auth as any)?.user?.role;
  if (role === "EMPLOYEE") {
    const blocked = EMPLOYEE_BLOCKED.some((prefix) => pathname.startsWith(prefix));
    if (blocked) return NextResponse.redirect(new URL("/my-profile", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
