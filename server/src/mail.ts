/**
 * Code Empire - Mail
 *
 * Sends one-time codes, or prints them during development.
 */

import nodemailer from "nodemailer";

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, NODE_ENV } = process.env;

if (!SMTP_HOST && NODE_ENV === "production") {
  throw new Error("SMTP_HOST is required in production");
}

const transport = SMTP_HOST
  ? nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: Number(SMTP_PORT) === 465,
      requireTLS: true,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    })
  : null;

export async function sendCode(email: string, code: string) {
  if (!transport) {
    console.log(`[dev] code for ${email}: ${code}`);
    return;
  }

  await transport
    .sendMail({
      from: SMTP_USER,
      to: email,
      subject: "کد تایید امپراتوری کد",
      text: `کد تایید شما: ${code}\nاین کد تا 10 دقیقه معتبر است.`,
    })
    .catch((error) => console.error("Mail failed", error));
}

export async function sendRegistration(text: string, replyTo?: string) {
  const to = process.env.REGISTER_TO || process.env.ADMIN_EMAIL;

  if (!transport) {
    console.log(`[dev] registration for ${to}:\n${text}`);
    return;
  }

  await transport.sendMail({
    from: SMTP_USER,
    to,
    replyTo,
    subject: "درخواست ثبت‌نام جدید",
    text,
  });
}
