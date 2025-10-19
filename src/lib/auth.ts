import NextAuth, { type DefaultSession } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { compare } from "bcrypt";
import { db } from "@/lib/db";
import { signInSchema } from "@/lib/validations";
import type { UserRole } from "@/types";

// Extend the built-in session types
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: UserRole;
      coachId?: string;
      clientId?: string;
    } & DefaultSession["user"];
  }

  interface User {
    role: UserRole;
    coachId?: string;
    clientId?: string;
  }
}

export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut,
} = NextAuth({
  adapter: PrismaAdapter(db),
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/auth/signin",
    signOut: "/auth/signout",
    error: "/auth/error",
    verifyRequest: "/auth/verify",
    newUser: "/onboarding",
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      allowDangerousEmailAccountLinking: true,
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          // Validate credentials
          const { email, password } = signInSchema.parse(credentials);

          // Find user
          const user = await db.user.findUnique({
            where: { email },
            include: {
              coach: true,
              client: true,
            },
          });

          if (!user || !user.password) {
            return null;
          }

          // Verify password
          const isPasswordValid = await compare(password, user.password);

          if (!isPasswordValid) {
            return null;
          }

          // Return user with role and IDs
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            image: user.image,
            role: user.role,
            coachId: user.coach?.id,
            clientId: user.client?.id,
          };
        } catch (error) {
          console.error("Auth error:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      // Initial sign in
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.coachId = user.coachId;
        token.clientId = user.clientId;
      }

      // Update session
      if (trigger === "update" && session) {
        token = { ...token, ...session };
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as UserRole;
        session.user.coachId = token.coachId as string | undefined;
        session.user.clientId = token.clientId as string | undefined;
      }

      return session;
    },
    async signIn({ user, account, profile }) {
      // For OAuth providers, create coach profile if new user
      if (account?.provider === "google" && user.email) {
        const existingUser = await db.user.findUnique({
          where: { email: user.email },
          include: { coach: true },
        });

        // If new user, create coach profile (default role)
        if (!existingUser) {
          // Coach will be created in onboarding flow
          return true;
        }
      }

      return true;
    },
  },
  events: {
    async createUser({ user }) {
      // Send welcome email (TODO: implement with Resend)
      console.log("New user created:", user.email);
    },
  },
  debug: process.env.NODE_ENV === "development",
});
