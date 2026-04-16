import { compare } from "bcryptjs";
import { type NextAuthOptions, getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

import { prisma } from "@/lib/db";
import { loginSchema } from "@/lib/validators";

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt"
  },
  pages: {
    signIn: "/login"
  },
  providers: [
    CredentialsProvider({
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);

        if (!parsed.success) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email.toLowerCase() },
          include: { athleteProfile: true }
        });

        if (!user) {
          return null;
        }

        const isValidPassword = await compare(parsed.data.password, user.passwordHash);

        if (!isValidPassword) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          onboardingCompleted: user.athleteProfile?.onboardingCompleted ?? false
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id;
        token.phone = user.phone;
        token.role = user.role;
        token.onboardingCompleted = user.onboardingCompleted;
      }

      if (trigger === "update" && token.id) {
        const refreshed = await prisma.user.findUnique({
          where: { id: token.id },
          include: { athleteProfile: true }
        });

        if (refreshed) {
          token.name = refreshed.name;
          token.email = refreshed.email;
          token.phone = refreshed.phone;
          token.role = refreshed.role;
          token.onboardingCompleted = refreshed.athleteProfile?.onboardingCompleted ?? false;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.phone = token.phone;
        session.user.role = token.role;
        session.user.onboardingCompleted = token.onboardingCompleted;
      }

      return session;
    }
  },
  secret: process.env.NEXTAUTH_SECRET
};

export function getServerAuthSession() {
  return getServerSession(authOptions);
}
