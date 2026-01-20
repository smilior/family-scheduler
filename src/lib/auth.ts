import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "./db";
import * as schema from "./db/schema";

// 許可するメールアドレス（家族のみ）
const allowedEmails = [
  "m_nakagawa@smilior.com",
];

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "sqlite",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: {
    enabled: false, // Google認証のみ使用
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  callbacks: {
    // 許可されたメールのみサインイン可能
    async onBeforeCreateUser({ user }: { user: { email: string; name: string; image?: string | null } }) {
      if (!allowedEmails.includes(user.email)) {
        throw new Error("このアプリは招待されたユーザーのみ利用できます");
      }
      return user;
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30日
    updateAge: 60 * 60 * 24, // 1日ごとに更新
  },
  plugins: [
    nextCookies(), // Server Actionsでのcookie設定用（最後に配置）
  ],
});

export type Session = typeof auth.$Infer.Session;
