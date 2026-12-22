import nodemailer, { type Transporter } from "nodemailer";
import { CONTACT_EMAIL, SITE_URL } from "@/lib/site";

// Gmail unless EMAIL_HOST says otherwise. Any service with an SMTP login works, so moving to one
// that sends from the app's own domain is a change of settings, not of code. See the README.
const host = process.env.EMAIL_HOST?.trim() || "smtp.gmail.com";
// Google shows app passwords in groups of four, and they are often pasted with the spaces.
const password = process.env.EMAIL_PASSWORD?.replace(/\s/g, "");
const APP_NAME = "Watashi No Nihongo";

/** Whether the email settings are there. Without them nobody can reset a password. */
export const emailReady = Boolean(CONTACT_EMAIL && password);

let transport: Transporter | null = null;
function getTransport() {
  transport ??= nodemailer.createTransport({
    host,
    port: Number(process.env.EMAIL_PORT) || 465,
    secure: (Number(process.env.EMAIL_PORT) || 465) === 465,
    requireTLS: true,
    auth: { user: process.env.EMAIL_USER?.trim() || CONTACT_EMAIL!, pass: password },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
  return transport;
}

async function send(to: string, subject: string, text: string) {
  // { name, address } objects are never parsed as a list, so an odd address can't add a recipient.
  await getTransport().sendMail({
    from: { name: APP_NAME, address: CONTACT_EMAIL! },
    to: { name: "", address: to },
    subject,
    text: `${text}\n\n${APP_NAME}\n${SITE_URL}\n`,
  });
}

export function sendResetLink(to: string, token: string) {
  // The token is after a #, which browsers never send to a server, so it stays out of access logs.
  return send(
    to,
    "Choose a new password",
    `Someone asked to reset the password for your ${APP_NAME} account.

To choose a new password, open this link within one hour:
${SITE_URL}/reset-password#${token}

If this was not you, you can ignore this email. Your password stays the same.`,
  );
}

export function sendPasswordChanged(to: string) {
  return send(
    to,
    "Your password was changed",
    `The password for your ${APP_NAME} account was just changed, and every device that was signed in has been signed out.

If this was not you, choose a new password now:
${SITE_URL}/forgot-password`,
  );
}
