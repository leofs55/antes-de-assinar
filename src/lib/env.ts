import { z } from "zod";

const esquema = z.object({
  DATABASE_URL: z.string().startsWith("mysql://"),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.url(),
  SMTP_URL: z.string().min(1),
  EMAIL_REMETENTE: z.string().min(1),
  CHAVE_ENDERECO: z.base64().length(44),
});

export const env = esquema.parse(process.env);
