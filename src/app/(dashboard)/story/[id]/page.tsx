import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StoryPlayer } from "@/components/story/story-player";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/session";
import { STORIES, storyById } from "@/lib/stories";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: storyById((await params).id)?.title ?? "Story" };
}

export default async function StoryPage({ params }: Props) {
  const userId = await requireUserId();
  const story = storyById((await params).id);
  if (!story) notFound();
  const run = await prisma.storyRun.findUnique({ where: { userId_storyId: { userId, storyId: story.id } } });
  const next = STORIES[STORIES.indexOf(story) + 1];
  return <StoryPlayer story={story} found={run?.endings ?? []} next={next ? { id: next.id, title: next.title } : null} />;
}
