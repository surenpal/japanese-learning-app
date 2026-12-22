import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

const LINK_LIFETIME = 60 * MINUTE;
/** One address can't be flooded with emails... */
const WAIT_BETWEEN_LINKS = MINUTE;
const LINKS_PER_LEARNER_PER_DAY = 5;
/** ...and the app stays below Gmail's limit of 500 emails a day. */
const LINKS_PER_DAY = 200;

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

/**
 * Makes a reset link for the account with this email. Returns null when there is no such account
 * or it has had enough links for now. The email must go to the returned address, not the typed one.
 */
export async function createResetToken(typedEmail: string): Promise<{ email: string; token: string } | null> {
  // Old accounts keep the capitals they were typed with. "insensitive" also treats _ and % as
  // wildcards, so the results are compared again here.
  const matches = await prisma.user.findMany({
    where: { email: { equals: typedEmail, mode: "insensitive" } },
    select: { id: true, email: true },
  });
  const user =
    matches.find((u) => u.email === typedEmail) ?? matches.find((u) => u.email.toLowerCase() === typedEmail.toLowerCase());
  // The reasons go to the log only, without the address. Visitors always get the same answer.
  if (!user) {
    console.info("[PASSWORD RESET] No email sent: no account uses the address that was typed.");
    return null;
  }

  const now = Date.now();
  // Expired links are kept for a day because they count towards the limits.
  await prisma.passwordResetToken.deleteMany({ where: { createdAt: { lt: new Date(now - DAY) } } });
  const [sentToday, latest, sentToAll] = await Promise.all([
    prisma.passwordResetToken.count({ where: { userId: user.id } }),
    prisma.passwordResetToken.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, select: { createdAt: true } }),
    prisma.passwordResetToken.count(),
  ]);
  if (latest && now - latest.createdAt.getTime() < WAIT_BETWEEN_LINKS) {
    console.info("[PASSWORD RESET] No email sent: this account got a link less than a minute ago.");
    return null;
  }
  if (sentToday >= LINKS_PER_LEARNER_PER_DAY) {
    console.info(`[PASSWORD RESET] No email sent: this account already had ${LINKS_PER_LEARNER_PER_DAY} links in the last day.`);
    return null;
  }
  if (sentToAll >= LINKS_PER_DAY) {
    console.error("[PASSWORD RESET] The daily limit for reset emails is used up.");
    return null;
  }

  const token = randomBytes(32).toString("base64url");
  await prisma.passwordResetToken.create({
    data: { userId: user.id, tokenHash: hash(token), expiresAt: new Date(now + LINK_LIFETIME) },
  });
  return { email: user.email, token };
}

/** Sets the new password and returns the account's email, or null when the link is used, old or wrong. */
export async function resetPassword(token: string, newPassword: string): Promise<string | null> {
  const link = { tokenHash: hash(token), expiresAt: { gt: new Date() } };
  const found = await prisma.passwordResetToken.findFirst({ where: link, select: { userId: true } });
  if (!found) return null;

  const password = await bcrypt.hash(newPassword, 10);
  return prisma.$transaction(async (tx) => {
    // Deleting the link is what claims it, so two requests at once can't both use it.
    const { count } = await tx.passwordResetToken.deleteMany({ where: link });
    if (count === 0) return null;
    await tx.passwordResetToken.deleteMany({ where: { userId: found.userId } });
    const user = await tx.user.update({
      where: { id: found.userId },
      data: { password, passwordChangedAt: new Date() },
      select: { email: true },
    });
    return user.email;
  });
}
