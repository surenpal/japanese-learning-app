import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

/** Changes with every password reset. A sign-in remembers it, so a reset also ends the sign-ins of an intruder. */
const passwordVersion = (user: { passwordChangedAt: Date | null }) => user.passwordChangedAt?.getTime() ?? 0;

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: { strategy: "jwt" },
  secret: process.env.AUTH_SECRET,
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          const parsed = loginSchema.safeParse(credentials);
          if (!parsed.success) return null;

          const user = await prisma.user.findUnique({
            where: { email: parsed.data.email },
          });

          if (!user || !user.password) return null;

          const valid = await bcrypt.compare(parsed.data.password, user.password);
          if (!valid) return null;

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            image: user.image,
            passwordVersion: passwordVersion(user),
          };
        } catch (err) {
          console.error("[AUTH ERROR]", err);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) {
        token.id = user.id;
        token.passwordVersion = user.passwordVersion;
        return token;
      }
      if (!token.id) return token;
      let current;
      try {
        current = await prisma.user.findUnique({ where: { id: token.id }, select: { passwordChangedAt: true } });
      } catch (err) {
        // A database hiccup should not sign everyone out.
        console.error("[SESSION CHECK ERROR]", err);
        return token;
      }
      // Null ends the sign-in: the account is gone, or its password was reset after this sign-in.
      if (!current || passwordVersion(current) !== (token.passwordVersion ?? 0)) return null;
      return token;
    },
    async session({ session, token }) {
      if (token.id) session.user.id = token.id as string;
      return session;
    },
  },
});
