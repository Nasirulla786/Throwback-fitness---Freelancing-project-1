import nodemailer from "nodemailer";
import { env } from "./env.js";

const isSmtpConfigured = Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);

const transporter = isSmtpConfigured
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    })
  : null;

export async function sendEmail({ to, subject, text, html }) {
  if (!transporter) {
    console.log(`[Mailer:DevFallback] To: ${to} | Subject: ${subject}\n${text}`);
    return { delivered: false, fallbackLogged: true };
  }

  await transporter.sendMail({
    from: env.EMAIL_FROM,
    to,
    subject,
    text,
    html,
  });
  return { delivered: true, fallbackLogged: false };
}
