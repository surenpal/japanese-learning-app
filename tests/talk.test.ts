import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { allowance, dailySeconds, monthlySeconds, usedSeconds } from "@/lib/talk/limits";
import { sessionConfig } from "@/lib/talk/session";
import { TOPICS } from "@/lib/talk/topics";
import { addEvent, type Said } from "@/lib/talk/transcript";
import { JLPT_LEVELS } from "@/lib/utils";

afterEach(() => {
  delete process.env.VOICE_DAILY_MINUTES;
  delete process.env.VOICE_MONTHLY_MINUTES;
});

const at = (seconds: number) => new Date(Date.UTC(2026, 11, 22) + seconds * 1000);

test("an open call counts in full until it is hung up", () => {
  assert.equal(usedSeconds([{ startedAt: at(0), endsAt: at(600), endedAt: null }]), 600);
  assert.equal(usedSeconds([{ startedAt: at(0), endsAt: at(600), endedAt: at(90) }, { startedAt: at(100), endsAt: at(200), endedAt: at(130) }]), 120);
});

test("a call gets the smaller of the learner's and the app's time left", () => {
  process.env.VOICE_DAILY_MINUTES = "10";
  process.env.VOICE_MONTHLY_MINUTES = "100";
  assert.deepEqual(allowance(0, 0), { seconds: 600, reason: null });
  assert.deepEqual(allowance(0, 5900), { seconds: 100, reason: null });
  assert.deepEqual(allowance(590, 590), { seconds: 0, reason: "daily" });
  assert.deepEqual(allowance(0, 6000), { seconds: 0, reason: "monthly" });
});

test("a missing or broken limit setting falls back to a safe one, and 0 closes calls", () => {
  assert.equal(dailySeconds(), 600);
  process.env.VOICE_MONTHLY_MINUTES = "lots";
  assert.equal(monthlySeconds(), 7200);
  process.env.VOICE_MONTHLY_MINUTES = "0";
  assert.equal(allowance(0, 0).reason, "monthly");
});

test("the learner's words keep their place though they arrive after Poko's answer", () => {
  let said: Said[] = [];
  for (const e of [
    { type: "input_audio_buffer.committed", item_id: "a" },
    { type: "response.output_audio_transcript.delta", item_id: "b", delta: "へえ、" },
    { type: "response.output_audio_transcript.delta", item_id: "b", delta: "いいですね。" },
    { type: "conversation.item.input_audio_transcription.completed", item_id: "a", transcript: "すしを食べました。" },
  ]) said = addEvent(said, e);
  assert.deepEqual(said, [{ id: "a", who: "you", text: "すしを食べました。" }, { id: "b", who: "poko", text: "へえ、いいですね。" }]);
});

test("a cough leaves no empty line", () => {
  const said = addEvent([], { type: "input_audio_buffer.committed", item_id: "a" });
  assert.deepEqual(addEvent(said, { type: "conversation.item.input_audio_transcription.completed", item_id: "a", transcript: " " }), []);
});

test("every level and topic makes a session with limits on its length", () => {
  for (const level of JLPT_LEVELS) for (const topic of TOPICS) {
    const s = sessionConfig(level, topic);
    assert.ok(s.instructions.includes(level) && s.instructions.includes(topic.brief));
    assert.ok(s.max_output_tokens <= 4096 && s.audio.output.speed >= 0.25 && s.audio.output.speed <= 1.5);
  }
});
