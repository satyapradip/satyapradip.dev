import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { timingSafeEqual } from "node:crypto";
import { siteUrl } from "./site";

// A development URL was carried over to the production project. NextAuth v4
// reads NEXTAUTH_URL at request time for its callback origin and cookie policy.
if (
  process.env.VERCEL_ENV === "production" &&
  !process.env.NEXTAUTH_URL?.startsWith("https://")
) {
  process.env.NEXTAUTH_URL = siteUrl;
}

function configured(value?: string) {
  return (value ?? "").trim().replace(/^(['"])(.*)\1$/, "$2");
}
export function ownerEmail() {
  return configured(process.env.ADMIN_EMAIL).toLowerCase();
}
export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Portfolio owner",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = ownerEmail();
        const expected = Buffer.from(configured(process.env.ADMIN_PASSWORD));
        const password = Buffer.from(credentials?.password ?? "");
        if (
          !email ||
          !expected.length ||
          !process.env.NEXTAUTH_SECRET ||
          credentials?.email?.trim().toLowerCase() !== email ||
          password.length !== expected.length ||
          !timingSafeEqual(password, expected)
        )
          return null;
        return { id: "portfolio-owner", email };
      },
    }),
  ],
  pages: { signIn: "/admin/login", error: "/admin/login" },
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.owner = user.id === "portfolio-owner";
      return token;
    },
    async session({ session, token }) {
      if (!token.owner || !ownerEmail() || token.email !== ownerEmail())
        session.user = undefined;
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
