import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "./db";
import { users } from "./db/schema";
import { eq } from "drizzle-orm";

// Parse demo users from env
function getDemoUsers() {
  const demoUsersEnv =
    process.env.DEMO_USERS ||
    "demo@example.com:password123";

  return demoUsersEnv.split(",").map((pair) => {
    const [email, password] = pair.split(":");
    return { email, password };
  });
}

export const authOptions: NextAuthOptions = {
  adapter: DrizzleAdapter(db) as any,
  providers: [
    CredentialsProvider({
      name: "Demo Login",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        // ✅ Check demo users
        const demoUsers = getDemoUsers();
        const demoUser = demoUsers.find(
          (u) =>
            u.email === credentials.email && u.password === credentials.password
        );

        if (!demoUser) return null;

        // ✅ Ensure user exists in DB
        let user = await db
          .select()
          .from(users)
          .where(eq(users.email, credentials.email))
          .then((rows) => rows[0]);

        if (!user) {
          const [newUser] = await db
            .insert(users)
            .values({
              email: credentials.email,
              name: credentials.email.split("@")[0],
              role: credentials.email.includes("admin") ? "admin" : "user",
            })
            .returning();
          user = newUser;
        }

        return {
          id: String(user.id),
          email: user.email,
          name: user.name,
          role: user.role ?? "user", // 👈 always string
        };
      },
    }),
  ],
  pages: {
    signIn: "/auth/signin",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
  session: {
    strategy: "jwt",
  },
};
