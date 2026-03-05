import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;

        const user = await db.user.findUnique({
          where: { email },
          include: { organization: true },
        });

        if (!user) return null;

        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          locale: user.locale,
          organizationId: user.organizationId,
          organizationNameEn: user.organization.nameEn,
          organizationNameAr: user.organization.nameAr,
        };
      },
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.locale = (user as any).locale;
        token.organizationId = (user as any).organizationId;
        token.organizationNameEn = (user as any).organizationNameEn;
        token.organizationNameAr = (user as any).organizationNameAr;
      }
      return token;
    },
    session({ session, token }) {
      session.user.role = token.role as string;
      session.user.locale = token.locale as string;
      session.user.organizationId = token.organizationId as string;
      session.user.organizationNameEn = token.organizationNameEn as string;
      session.user.organizationNameAr = token.organizationNameAr as string;
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
});

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: string;
      locale: string;
      organizationId: string;
      organizationNameEn: string;
      organizationNameAr: string;
    };
  }
}
