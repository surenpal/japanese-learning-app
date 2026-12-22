import { after, NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { emailReady, sendResetLink } from "@/lib/email";
import { createResetToken } from "@/lib/password-reset";

const schema = z.object({ email: z.string().trim().max(254).email() });

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Type your email address." }, { status: 400 });
  if (!emailReady) {
    return NextResponse.json({ error: "Password reset is not available yet. Please try again another day." }, { status: 503 });
  }

  // Everything that depends on the account happens after the answer is sent. The answer and the time
  // it takes are then the same whether or not there is an account with this email.
  after(async () => {
    try {
      const link = await createResetToken(parsed.data.email);
      if (link) await sendResetLink(link.email, link.token);
    } catch (err) {
      console.error("[FORGOT PASSWORD ERROR]", err);
    }
  });
  return NextResponse.json({ ok: true });
}
