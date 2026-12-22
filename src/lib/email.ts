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

/** The reason in words that point to the setting to fix. It never includes the password. */
function explain(err: unknown): string {
  const { code, responseCode, message } = err as { code?: string; responseCode?: number; message?: string };
  if (code === "EAUTH") {
    return `${host} refused the sign-in for EMAIL_ADDRESS (${responseCode ?? code}). For Gmail, EMAIL_PASSWORD must be a 16-letter app password made in that same account, not its normal password. After changing it in Vercel, redeploy.`;
  }
  return `${host} could not be used: ${message ?? code ?? "unknown error"}`;
}

const MINUTE = 60_000;
let lastCheck: { ok: boolean; until: number } | null = null;

/**
 * Signs in to the email service without sending anything. This says nothing about any account, so a
 * visitor can be told the result. It is remembered for a while so that visitors can't make the app
 * sign in over and over, which Google may block.
 */
export async function emailWorks(): Promise<boolean> {
  if (!emailReady) {
    console.error("[EMAIL] EMAIL_ADDRESS or EMAIL_PASSWORD is not set.");
    return false;
  }
  if (lastCheck && Date.now() < lastCheck.until) return lastCheck.ok;
  let ok = true;
  try {
    await getTransport().verify();
  } catch (err) {
    ok = false;
    console.error(`[EMAIL] ${explain(err)}`);
  }
  lastCheck = { ok, until: Date.now() + (ok ? 10 : 1) * MINUTE };
  return ok;
}

async function send(to: string, subject: string, text: string) {
  // { name, address } objects are never parsed as a list, so an odd address can't add a recipient.
  try {
    await getTransport().sendMail({
      from: { name: APP_NAME, address: CONTACT_EMAIL! },
      to: { name: "", address: to },
      subject,
      text: `${text}\n\n${APP_NAME}\n${SITE_URL}\n`,
    });
    console.info(`[EMAIL] Sent "${subject}".`);
  } catch (err) {
    lastCheck = null;
    console.error(`[EMAIL] Could not send "${subject}". ${explain(err)}`);
  }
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
