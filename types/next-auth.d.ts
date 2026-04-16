import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      phone: string;
      role: "ATHLETE" | "ADMIN";
      onboardingCompleted: boolean;
    };
  }

  interface User {
    phone: string;
    role: "ATHLETE" | "ADMIN";
    onboardingCompleted: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    phone: string;
    role: "ATHLETE" | "ADMIN";
    onboardingCompleted: boolean;
  }
}
