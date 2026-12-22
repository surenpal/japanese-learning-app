import { after, NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { emailReady, sendPasswordChanged } from "@/lib/email";
import { resetPassword } from "@/lib/password-reset";

const schema = z.object({ token: z.string().min(1).max(200), password: z.string().min(6).max(200) });

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Use a password of 6 to 200 characters." }, { status: 400 });

  try {
    const email = await resetPassword(parsed.data.token, parsed.data.password);
    if (!email) return NextResponse.json({ error: "This link has expired or was already used." }, { status: 410 });

    if (emailReady) {
      after(() => sendPasswordChanged(email).catch((err) => console.error("[PASSWORD CHANGED EMAIL ERROR]", err)));
    }
    // Whoever has the link reads this mailbox, so the address is no secret to them. The page signs in with it.
    return NextResponse.json({ email });
  } catch (err) {
    console.error("[RESET PASSWORD ERROR]", err);
    return NextResponse.json({ error: "Something went wrong. Try again in a moment." }, { status: 500 });
  }
}
