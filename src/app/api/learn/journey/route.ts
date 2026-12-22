import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { cityByKey } from "@/lib/journey/cities";
import { stampKeyOf } from "@/lib/journey/journey";
import { finishedLessons } from "@/lib/journey/server";

/** Presses a city's stamp into the learner's book. Only for cities their train has reached. */
export async function POST(req: NextRequest) {
  const userId = (await auth())?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const city = typeof body?.city === "string" ? cityByKey(body.city) : undefined;
  if (!city) return NextResponse.json({ error: "Unknown city" }, { status: 400 });
  if ((await finishedLessons(userId)) < city.at) return NextResponse.json({ error: "Not there yet" }, { status: 403 });

  await prisma.learnerStamp.createMany({ data: { userId, key: stampKeyOf(city) }, skipDuplicates: true });
  return NextResponse.json({ ok: true });
}
