import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { UserRole } from "@prisma/client";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = credentials.email.trim().toLowerCase();

        const user = (await prisma.user.findFirst({
          where: {
            email: {
              equals: email,
              mode: "insensitive",
            },
          },
          include: {
            publisherProfile: {
              select: {
                adminVerified: true,
                adminVerifiedAt: true,
                isTrafficVerified: true,
                trafficVerifiedAt: true,
                isVerified: true,
              },
            },
            advertiserProfile: {
              select: {
                adminVerified: true,
                adminVerifiedAt: true,
              },
            },
          },
        })) as any;

        if (!user || !user.password) {
          return null;
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password,
        );

        if (!isPasswordValid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role || undefined,
          isOnboarded: user.isOnboarded,
          adminVerified:
            user.publisherProfile?.adminVerified ??
            user.advertiserProfile?.adminVerified ??
            false,
          adminVerifiedAt:
            user.publisherProfile?.adminVerifiedAt?.toISOString() ??
            user.advertiserProfile?.adminVerifiedAt?.toISOString() ??
            null,
          isTrafficVerified: user.publisherProfile?.isTrafficVerified ?? false,
          trafficVerifiedAt:
            user.publisherProfile?.trafficVerifiedAt?.toISOString() ?? null,
          isVerified: user.publisherProfile?.isVerified ?? false,
          image: user.image,
        } as any;
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user, trigger }) {
      // If this is a sign-in, update token with user data
      if (user) {
        token.role = user.role;
        token.isOnboarded = user.isOnboarded;
        token.adminVerified = user.adminVerified ?? false;
        token.adminVerifiedAt = user.adminVerifiedAt ?? null;
        token.isTrafficVerified = user.isTrafficVerified ?? false;
        token.trafficVerifiedAt = user.trafficVerifiedAt ?? null;
        token.isVerified = user.isVerified ?? false;
      }

      const shouldRefreshVerification =
        trigger === "update" ||
        (token.sub && typeof token.adminVerified === "undefined");

      if (shouldRefreshVerification && token.sub) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.sub },
          select: {
            role: true,
            isOnboarded: true,
            publisherProfile: {
              select: {
                adminVerified: true,
                adminVerifiedAt: true,
                isTrafficVerified: true,
                trafficVerifiedAt: true,
                isVerified: true,
              },
            },
            advertiserProfile: {
              select: {
                adminVerified: true,
                adminVerifiedAt: true,
              },
            },
          },
        });

        if (dbUser) {
          token.role = dbUser.role || undefined;
          token.isOnboarded = dbUser.isOnboarded;
          token.adminVerified =
            dbUser.publisherProfile?.adminVerified ??
            dbUser.advertiserProfile?.adminVerified ??
            false;
          token.adminVerifiedAt =
            dbUser.publisherProfile?.adminVerifiedAt?.toISOString() ??
            dbUser.advertiserProfile?.adminVerifiedAt?.toISOString() ??
            null;
          token.isTrafficVerified =
            dbUser.publisherProfile?.isTrafficVerified ?? false;
          token.trafficVerifiedAt =
            dbUser.publisherProfile?.trafficVerifiedAt?.toISOString() ?? null;
          token.isVerified = dbUser.publisherProfile?.isVerified ?? false;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.sub!;
        session.user.role = token.role as UserRole;
        session.user.isOnboarded = token.isOnboarded as boolean;
        session.user.adminVerified = token.adminVerified as boolean;
        session.user.adminVerifiedAt = token.adminVerifiedAt as string | null;
        session.user.isTrafficVerified = token.isTrafficVerified as boolean;
        session.user.trafficVerifiedAt = token.trafficVerifiedAt as
          | string
          | null;
        session.user.isVerified = token.isVerified as boolean;
      }
      return session;
    },
  },
  pages: {
    signIn: "/auth/signin",
    // signUp: "/auth/signup", // Custom page not supported in NextAuth
  },
  secret: process.env.NEXTAUTH_SECRET,
};

declare module "next-auth" {
  interface User {
    role?: UserRole;
    isOnboarded?: boolean;
    adminVerified?: boolean;
    adminVerifiedAt?: string | null;
    isTrafficVerified?: boolean;
    trafficVerifiedAt?: string | null;
    isVerified?: boolean;
  }

  interface Session {
    user: {
      id: string;
      email: string;
      name?: string;
      image?: string;
      role?: UserRole;
      isOnboarded?: boolean;
      adminVerified?: boolean;
      adminVerifiedAt?: string | null;
      isTrafficVerified?: boolean;
      trafficVerifiedAt?: string | null;
      isVerified?: boolean;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: UserRole;
    isOnboarded?: boolean;
    adminVerified?: boolean;
    adminVerifiedAt?: string | null;
    isTrafficVerified?: boolean;
    trafficVerifiedAt?: string | null;
    isVerified?: boolean;
  }
}
