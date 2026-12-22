import { createHash } from "node:crypto";

const base = () => process.env.OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1";
const authorization = () => ({ Authorization: `Bearer ${process.env.OPENAI_API_KEY?.trim()}` });

/** Connects a browser to OpenAI. After this the sound goes between the two, not through our server. */
export async function openCall(sdp: string, session: object, userId: string): Promise<{ sdp: string; callId: string | null }> {
  const form = new FormData();
  form.set("sdp", sdp);
  form.set("session", JSON.stringify(session));
  const res = await fetch(`${base()}/realtime/calls`, {
    method: "POST",
    headers: {
      ...authorization(),
      // Lets OpenAI point to one account when someone misuses calls, without knowing who it is.
      "OpenAI-Safety-Identifier": createHash("sha256").update(userId).digest("hex"),
    },
    body: form,
    signal: AbortSignal.timeout(15_000),
  });
  const body = await res.text();
  if (!res.ok) throw new Error(`OpenAI refused the call (${res.status}): ${body.slice(0, 500)}`);
  // Location: /v1/realtime/calls/rtc_...
  const callId = res.headers.get("location")?.split("?")[0].split("/").pop() || null;
  if (!callId) console.error("[VOICE] OpenAI sent no call id, so this call can't be ended from the server.");
  return { sdp: body, callId };
}

/** Ends a call. True when it was still going on. */
export async function hangUp(callId: string): Promise<boolean> {
  try {
    const res = await fetch(`${base()}/realtime/calls/${encodeURIComponent(callId)}/hangup`, {
      method: "POST",
      headers: authorization(),
      signal: AbortSignal.timeout(5_000),
    });
    // 404 is the normal answer for a call that is already over.
    if (!res.ok && res.status !== 404) console.error(`[VOICE] Hang up failed (${res.status}): ${(await res.text()).slice(0, 300)}`);
    return res.ok;
  } catch (err) {
    console.error("[VOICE] Hang up failed:", err);
    return false;
  }
}
