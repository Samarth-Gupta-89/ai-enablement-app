import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

// Optional: restrict sign-in to one email domain, e.g. "sadhguru.org".
const allowedDomain = process.env.ALLOWED_EMAIL_DOMAIN?.trim().toLowerCase();

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      authorization: allowedDomain
        ? { params: { hd: allowedDomain, prompt: "select_account" } }
        : { params: { prompt: "select_account" } },
    }),
  ],
  session: { strategy: "jwt" },
  pages: { signIn: "/", error: "/" },
  callbacks: {
    async signIn({ profile }) {
      const email = (profile?.email ?? "").toLowerCase();
      const verified = (profile as { email_verified?: boolean } | undefined)?.email_verified;
      if (!email || verified === false) return false;
      if (allowedDomain && !email.endsWith(`@${allowedDomain}`)) return false;
      return true;
    },
  },
};
