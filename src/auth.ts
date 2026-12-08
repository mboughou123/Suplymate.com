import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { authConfig } from "@/auth.config";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { rateLimit } from "@/lib/rate-limit";
import {
  checkPhoneCode,
  findOrCreateGoogleUser,
  findOrCreatePhoneUser,
  isGoogleAuthConfigured,
  isPhoneAuthConfigured,
  normalizePhone,
} from "@/lib/social-auth";

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = (credentials?.email as string)?.trim().toLowerCase();
        const password = credentials?.password as string;
        if (!email || !password) return null;

        // Select only the columns auth needs so sign-in keeps working even if
        // newer additive columns haven't been migrated on this database yet.
        const user = await prisma.user.findUnique({
          where: { email },
          select: { id: true, email: true, name: true, passwordHash: true },
        });
        if (!user) return null;

        const valid = await verifyPassword(password, user.passwordHash);
        if (!valid) return null;

        // Role is read separately so sign-in still succeeds on a database that
        // predates the column.
        let role: string | undefined;
        try {
          const extra = await prisma.user.findUnique({
            where: { id: user.id },
            select: { role: true },
          });
          role = extra?.role ?? undefined;
        } catch {
          role = undefined;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role,
        };
      },
    }),
    // Phone sign-in: the code was texted by /api/phone-auth/start.
    Credentials({
      id: "phone",
      name: "phone",
      credentials: {
        phone: { label: "Phone", type: "tel" },
        code: { label: "Code", type: "text" },
      },
      async authorize(credentials) {
        if (!isPhoneAuthConfigured()) return null;
        const phone = normalizePhone(String(credentials?.phone ?? ""));
        const code = String(credentials?.code ?? "").trim();
        if (!phone || !code) return null;
        // Guesses are also capped by Twilio; this stops hammering early.
        if (!rateLimit(`phone-check:${phone}`, 8, 10 * 60_000).ok) return null;
        if (!(await checkPhoneCode(phone, code))) return null;
        const user = await findOrCreatePhoneUser(phone);
        return { id: user.id, email: user.email, name: user.name, role: user.role };
      },
    }),
    ...(isGoogleAuthConfigured()
      ? [Google({ clientId: process.env.AUTH_GOOGLE_ID, clientSecret: process.env.AUTH_GOOGLE_SECRET })]
      : []),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ account, profile }) {
      // Only accept Google accounts whose email Google has verified.
      if (account?.provider === "google") return profile?.email_verified === true && !!profile.email;
      return true;
    },
    async jwt(params) {
      // Auth.js gives OAuth users a random id; swap in our own account.
      if (params.account?.provider === "google" && params.user?.email) {
        const user = await findOrCreateGoogleUser({
          email: params.user.email,
          name: params.user.name,
          image: params.user.image,
        });
        params.user = { ...params.user, id: user.id, email: user.email, name: user.name, role: user.role };
      }
      return authConfig.callbacks!.jwt!(params);
    },
  },
});
