import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

/** The welcome questions. An empty body means they were skipped. */
const schema = z.object({
  goal: z.enum(["travel", "culture", "exam", "work", "people", "fun"]).nullish(),
  startLevel: z.enum(["N5", "N4", "N3", "N2", "N1"]).nullish(),
  dailyMinutes: z.number().int().min(5).max(120).optional(),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  await prisma.user.update({ where: { id: userId }, data: { ...parsed.data, onboardedAt: new Date() } });
  return NextResponse.json({ ok: true });
}
