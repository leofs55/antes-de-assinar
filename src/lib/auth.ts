import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { nextCookies } from "better-auth/next-js";
import { db } from "../db";
import { enviarEmail } from "./email";
import { env } from "./env";

export const auth = betterAuth({
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  database: drizzleAdapter(db, { provider: "mysql" }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 10,
    requireEmailVerification: true,
    sendResetPassword: async ({ user, url }) => {
      await enviarEmail(user.email, "Redefinir sua senha", `Acesse: ${url}`);
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    sendVerificationEmail: async ({ user, url }) => {
      await enviarEmail(user.email, "Confirme seu e-mail", `Acesse: ${url}`);
    },
  },
  user: {
    deleteUser: { enabled: true },
    additionalFields: {
      // input: false impede que alguém se cadastre já como admin.
      papel: { type: "string", required: true, defaultValue: "morador", input: false },
      bloqueado: { type: "boolean", required: true, defaultValue: false, input: false },
    },
  },
  // LGPD: a pessoa exclui a própria conta; as avaliações saem em cascata.
  plugins: [nextCookies()],
});
