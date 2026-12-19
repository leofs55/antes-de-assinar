import nodemailer from "nodemailer";
import { env } from "./env";

const transporte = nodemailer.createTransport(env.SMTP_URL);

export function enviarEmail(para: string, assunto: string, texto: string) {
  return transporte.sendMail({
    from: env.EMAIL_REMETENTE,
    to: para,
    subject: assunto,
    text: texto,
  });
}
