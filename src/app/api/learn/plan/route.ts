import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ensureProfile } from "@/lib/learn/record";

const schema = z.object({
  dailyMinutes: z.number().int().min(5).max(120).optional(),
  newPerDay: z.number().int().min(0).max(100).optional(),
  examDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  level: z.enum(["N5", "N4", "N3", "N2", "N1"]).optional(),
});

/** The learner's own plan: minutes a day, new cards a day, level and exam date. */
export async function POST(req: NextRequest) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid plan" }, { status: 400 });

  const { dailyMinutes, newPerDay, examDate, level } = parsed.data;
  await ensureProfile(userId);
  await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { dailyMinutes, startLevel: level } }),
    prisma.learnerProfile.update({ where: { userId }, data: { newPerDay, examDate } }),
  ]);
  return NextResponse.json({ ok: true });
}
