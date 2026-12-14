import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { api } from "@/lib/api";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          const response = await api.post("/auth/login", {
            email: credentials?.email,
            password: credentials?.password,
          });
          const data = response.data?.data;
          if (!data?.token) return null;
          return {
            id: Number(data.user.id),
            name: data.user.name,
            email: data.user.email,
            role: data.user.role,
            companyId: data.user.company_id,
            portalType: data.user.portal_type,
            accessToken: data.token,
          };
        } catch (error: unknown) {
          const err = error as { response?: { data?: { message?: string } }; code?: string };
          if (err.response?.data?.message) {
            throw new Error(err.response.data.message);
          }
          if (err.code === "ECONNREFUSED" || err.code === "ENOTFOUND" || !err.response) {
            throw new Error("Authentication service is unavailable. Please ensure the backend API is running.");
          }
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accessToken = user.accessToken;
        token.user = {
          id: Number(user.id),
          name: user.name || "",
          email: user.email || "",
          role: user.role || "recruiter",
          companyId: user.companyId,
          portalType: user.portalType,
        };
      }
      return token;
    },
    async session({ session, token }) {
      if (token.user) {
        session.user = token.user;
        session.accessToken = token.accessToken;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
};
