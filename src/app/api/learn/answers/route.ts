import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { recordLearning, type LearnAnswer } from "@/lib/learn/record";
import { isSkill } from "@/lib/learn/skills";

const KEY = /^[vkq]:.{1,200}$/;

/** Answers from exercises that are not quizzes, such as listening. See LearnAnswer for the fields. */
export async function POST(req: NextRequest) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const level = /^N[1-5]$/.test(body?.level) ? (body.level as string) : null;
  const answers: LearnAnswer[] = (Array.isArray(body?.answers) ? body.answers.slice(0, 150) : [])
    .filter((a: { skill?: unknown } | null) => a && isSkill(a.skill))
    .map((a: Record<string, unknown>) => ({
      key: typeof a.key === "string" && KEY.test(a.key) ? a.key : null,
      skill: a.skill as LearnAnswer["skill"],
      level,
      correct: a.correct === true,
      selected: typeof a.selected === "string" ? a.selected.slice(0, 300) : null,
    }));
  if (answers.length === 0) return NextResponse.json({ error: "No answers" }, { status: 400 });

  const reward = await recordLearning(userId, { answers, bonusXp: body.finished === true ? 5 : 0 });
  return NextResponse.json({ reward });
}
