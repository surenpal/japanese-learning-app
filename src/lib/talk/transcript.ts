/** One thing said on the call. `text` is null while the words are still being worked out. */
export type Said = { id: string; who: "you" | "poko"; text: string | null };

/** The messages from OpenAI that change what is shown on screen. */
export type CallEvent = { type: string; item_id?: string; delta?: string; transcript?: string };

const put = (said: Said[], next: Said) => (said.some((s) => s.id === next.id) ? said.map((s) => (s.id === next.id ? next : s)) : [...said, next]);

/**
 * Adds an event to the conversation. The learner's words arrive after Poko has begun to answer, so
 * their place is taken as soon as they stop speaking, and filled in later.
 */
export function addEvent(said: Said[], e: CallEvent): Said[] {
  const id = e.item_id;
  if (!id) return said;
  switch (e.type) {
    case "input_audio_buffer.committed":
      return said.some((s) => s.id === id) ? said : [...said, { id, who: "you", text: null }];
    case "conversation.item.input_audio_transcription.completed": {
      const text = e.transcript?.trim();
      return text ? put(said, { id, who: "you", text }) : said.filter((s) => s.id !== id);
    }
    case "conversation.item.input_audio_transcription.failed":
      return said.filter((s) => s.id !== id);
    case "response.output_audio_transcript.delta":
      return put(said, { id, who: "poko", text: (said.find((s) => s.id === id)?.text ?? "") + (e.delta ?? "") });
    case "response.output_audio_transcript.done":
      return e.transcript ? put(said, { id, who: "poko", text: e.transcript }) : said;
    default:
      return said;
  }
}
