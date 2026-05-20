import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { z } from "zod";

import { getUserByEmail } from "@/lib/data/users";
import { isDatabaseConfigured } from "@/lib/db";
import { roleForEmail } from "./admin";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const demoUsers = [
  {
    id: "demo_admin",
    name: "Demo Admin",
    email: "admin@example.com",
    password: "admin123",
    role: "admin" as const,
  },
  {
    id: "demo_user",
    name: "Demo User",
    email: "user@example.com",
    password: "user123",
    role: "user" as const,
  },
];

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);

        if (!parsed.success) {
          return null;
        }

        const email = parsed.data.email.toLowerCase();

        if (!isDatabaseConfigured) {
          const demo = demoUsers.find(
            (user) =>
              user.email === email && user.password === parsed.data.password,
          );

          if (!demo) {
            return null;
          }

          return {
            id: demo.id,
            name: demo.name,
            email: demo.email,
            role: demo.role,
          };
        }

        const user = await getUserByEmail(email);

        if (!user?.passwordHash) {
          return null;
        }

        const isValid = await compare(parsed.data.password, user.passwordHash);

        if (!isValid) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role ?? roleForEmail(user.email),
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role ?? roleForEmail(user.email);
      }

      if (!token.role) {
        token.role = roleForEmail(token.email);
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id);
        session.user.role = token.role ?? roleForEmail(session.user.email);
      }

      return session;
    },
  },
};
