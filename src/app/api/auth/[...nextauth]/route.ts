import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import type { NextAuthOptions, User } from "next-auth";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null; // ✅ return null (not throw) to comply with NextAuth type
        }

        const user = await db
          .select()
          .from(users)
          .where(eq(users.email, credentials.email))
          .then(res => res[0]);

        if (!user) {
          return null;
        }

        // ✅ Return a User object that matches next-auth's expected type
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          // either omit role or provide a fallback string
          role: user.role ?? "user",
        } satisfies User;
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/signin",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
