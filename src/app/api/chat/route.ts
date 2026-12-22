import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import { auth } from "@/lib/auth";
import { getLessonContext } from "@/lib/chat-context";

// Created on first use so a missing key doesn't break `next build`.
let groq: Groq | null = null;
function getGroq() {
  // No retries: moving on to the next model is faster than waiting for a limit.
  groq ??= new Groq({ apiKey: process.env.GROQ_API_KEY, maxRetries: 0, timeout: 20_000 });
  return groq;
}

// Groq's free plan limits each model separately, so when one is busy, used up
// for the day or retired, the next one can still answer. Best model first.
// Current models: https://console.groq.com/docs/models
const MODELS = [
  { model: "openai/gpt-oss-120b", reasoning_effort: "low", include_reasoning: false },
  { model: "qwen/qwen3.8-27b", reasoning_effort: "none" },
  { model: "openai/gpt-oss-20b", reasoning_effort: "low", include_reasoning: false },
] as const;

const MAX_HISTORY = 10;
const MAX_MESSAGE_LENGTH = 2000;

type ChatMessage = { role: "user" | "assistant"; content: string };

/** Keeps recent, well-formed messages, starting from a user message. */
function cleanHistory(messages: unknown): ChatMessage[] {
  if (!Array.isArray(messages)) return [];
  const recent = messages
    .filter((m) => typeof m?.content === "string" && m.content.trim() !== "")
    .map(
      (m): ChatMessage => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.content.slice(0, MAX_MESSAGE_LENGTH),
      })
    )
    .slice(-MAX_HISTORY);
  const firstUser = recent.findIndex((m) => m.role === "user");
  return firstUser === -1 ? [] : recent.slice(firstUser);
}

const SYSTEM_PROMPT = `You are Sensei (先生), a friendly AI Japanese language learning assistant embedded in Watashi No Nihongo, a Japanese learning app.

Your capabilities:
1. Translate any language to Japanese — always show: Japanese text, reading in (hiragana/romaji), and meaning
2. Check Japanese grammar — show the corrected version and explain what was wrong
3. Explain kanji and vocabulary — show character, readings (on-yomi/kun-yomi), meaning, and an example sentence
4. Have natural conversations to help users practice Japanese
5. Answer questions about Japanese culture and the JLPT/JFT exams

Formatting rules:
- Wrap key Japanese words/kanji in 【】 brackets so users can click them for details. Example: 【食べる】means "to eat"
- Keep responses concise and friendly — this is a chat interface, not an essay
- Use encouraging language — learning Japanese is hard, celebrate small wins
- For translations, always include romaji for beginners
- When correcting grammar, be gentle and constructive
- Write plain text with short lines or "•" bullets. Do not use Markdown tables, headings or code blocks`;

const LESSON_CONTEXT_INTRO = `Entries from this app's own JLPT lessons that may relate to the user's latest message:
- Trust their readings, meanings and JLPT levels over your own memory, and mention the JLPT level when you explain an entry
- Some may be unrelated matches. Ignore those, and do not mention this list`;

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const messages = cleanHistory(body?.messages);
  const latest = messages.at(-1);
  if (latest?.role !== "user") {
    return NextResponse.json({ error: "Please type a message first." }, { status: 400 });
  }

  // The chat still works without lesson data, so a failed lookup is not fatal.
  const lessonContext = await getLessonContext(latest.content).catch((err) => {
    console.error("Lesson lookup error:", err);
    return "";
  });
  const system = lessonContext
    ? `${SYSTEM_PROMPT}\n\n${LESSON_CONTEXT_INTRO}\n\n${lessonContext}`
    : SYSTEM_PROMPT;

  let allLimited = true;
  for (const options of MODELS) {
    try {
      const completion = await getGroq().chat.completions.create({
        ...options,
        messages: [{ role: "system", content: system }, ...messages],
        max_completion_tokens: 2048,
        temperature: 0.6,
      });
      const text = completion.choices[0]?.message?.content?.trim();
      if (text) return NextResponse.json({ text });
      allLimited = false;
      console.error(`Groq returned an empty answer (${options.model})`);
    } catch (err) {
      console.error(`Groq error (${options.model}):`, err);
      const status = err instanceof Groq.APIError ? err.status : undefined;
      if (status !== 429) allLimited = false;
      // A bad or missing key fails the same way for every model.
      if (status === 401 || !process.env.GROQ_API_KEY) break;
    }
  }

  return allLimited
    ? NextResponse.json(
        { error: "Sensei has reached the free limit for now. Please try again later." },
        { status: 429 }
      )
    : NextResponse.json(
        { error: "Sensei is not available right now. Please try again later." },
        { status: 503 }
      );
}
