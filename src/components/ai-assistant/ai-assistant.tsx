"use client";

import { usePathname } from "next/navigation";
import { useState, useRef, useEffect, useCallback } from "react";
import { X, Mic, MicOff, Send, Volume2, VolumeX, Languages, BookOpen, CheckSquare } from "lucide-react";
import { Poko } from "@/components/brand/poko";
import { Button } from "@/components/ui/button";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const QUICK_ACTIONS = [
  { label: "Translate", prompt: "Translate to Japanese: ", icon: Languages },
  { label: "Grammar", prompt: "Check my Japanese grammar: ", icon: CheckSquare },
  { label: "Explain", prompt: "Explain this word/kanji: ", icon: BookOpen },
];

const WELCOME_MESSAGE: Message = {
  role: "assistant",
  content:
    "こんにちは. I am Poko. Ask me about a word, a sentence or a grammar point, or write to me in Japanese and I will answer.\n\nI am an AI, so I can be wrong. For anything important, check a lesson too.",
};

/** Pages where the chat button would lie on top of the answers or the call, or give answers away in a test. */
const HIDDEN_ON = /^\/(play|story|coach\/(test|practice))\/|^\/coach\/practice|^\/talk/;

export function AIAssistant() {
  return HIDDEN_ON.test(usePathname()) ? null : <Assistant />;
}

function Assistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceInputLang, setVoiceInputLang] = useState<"en-US" | "ja-JP">("en-US");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const speakText = useCallback((text: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const clean = text.replace(/【|】/g, "").replace(/[*_]/g, "");
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = "ja-JP";
    utterance.rate = 0.85;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || isLoading) return;

      const userMsg: Message = { role: "user", content: text };
      const history = [...messages, userMsg];
      setMessages(history);
      setInput("");
      setIsLoading(true);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: history.map((m) => ({ role: m.role, content: m.content })),
          }),
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        const assistantMsg: Message = { role: "assistant", content: data.text ?? "Sorry, something went wrong." };
        setMessages((prev) => [...prev, assistantMsg]);
        if (voiceEnabled) speakText(assistantMsg.content);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: msg },
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [messages, isLoading, voiceEnabled, speakText]
  );

  const stopSpeaking = () => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  };

  const toggleVoiceInput = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is not supported in your browser. Try Chrome.");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = voiceInputLang;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (e: any) => {
      setInput(e.results[0][0].transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const formatMessage = (text: string) => {
    const parts = text.split(/(【[^】]+】)/g);
    return parts.map((part, i) => {
      if (part.startsWith("【") && part.endsWith("】")) {
        const word = part.slice(1, -1);
        return (
          <button
            key={i}
            type="button"
            className="font-semibold underline decoration-brand decoration-2 underline-offset-4"
            onClick={() => sendMessage(`Explain this word/kanji in detail: ${word}`)}
            title={`Click to learn about "${word}"`}
          >
            {word}
          </button>
        );
      }
      // The AI sometimes uses Markdown bold even when asked for plain text.
      return part
        .split(/(\*\*[^*]+\*\*)/g)
        .map((piece, j) =>
          /^\*\*[^*]+\*\*$/.test(piece) ? (
            <strong key={`${i}-${j}`}>{piece.slice(2, -2)}</strong>
          ) : (
            <span key={`${i}-${j}`}>{piece}</span>
          )
        );
    });
  };

  return (
    <>
      {/* Chat Panel */}
      {isOpen && (
        <div
          className="fixed inset-x-3 bottom-20 z-50 flex h-[min(32rem,calc(100dvh-7rem))] animate-rise flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl sm:left-auto sm:right-6 sm:w-96 lg:bottom-24"
          role="dialog"
          aria-label="Ask Poko"
          onKeyDown={(e) => e.key === "Escape" && setIsOpen(false)}
        >
          {/* Header */}
          <div className="bg-[#172036] p-3 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2.5">
              <Poko className="w-10" />
              <div>
                <p className="text-white font-semibold text-sm leading-tight">Ask Poko</p>
                <p className="text-white/70 text-xs">AI help with Japanese</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className={`w-8 h-8 hover:bg-white/10 ${
                  voiceEnabled ? "text-white" : "text-white/50"
                }`}
                onClick={() => {
                  setVoiceEnabled((v) => !v);
                  if (isSpeaking) stopSpeaking();
                }}
                title={voiceEnabled ? "Stop reading answers aloud" : "Read answers aloud"}
                aria-label={voiceEnabled ? "Stop reading answers aloud" : "Read answers aloud"}
              >
                {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="w-8 h-8 text-white/70 hover:text-white hover:bg-white/10"
                onClick={() => setIsOpen(false)}
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Quick actions */}
          <div className="flex gap-1.5 px-3 py-2 border-b border-line flex-shrink-0">
            {QUICK_ACTIONS.map(({ label, prompt, icon: Icon }) => (
              <button
                key={label}
                onClick={() => setInput(prompt)}
                className="flex items-center gap-1 min-h-9 rounded-full border border-line px-3 text-xs font-semibold text-ink-soft hover:border-ink-mute hover:text-ink"
              >
                <Icon className="w-3 h-3" />
                {label}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                {msg.role === "assistant" && (
                  <Poko className="mr-1.5 w-7 self-start" />
                )}
                <div
                  className={`max-w-[78%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap leading-relaxed ${
                    msg.role === "user"
                      ? "bg-ink text-paper rounded-tr-sm"
                      : "bg-sunk text-ink rounded-tl-sm"
                  }`}
                >
                  {msg.role === "assistant" ? formatMessage(msg.content) : msg.content}
                </div>
              </div>
            ))}

            {/* Loading indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <Poko className="mr-1.5 w-7 self-start" />
                <div className="bg-sunk rounded-2xl rounded-tl-sm px-3 py-3">
                  <div className="flex gap-1 items-center">
                    <span
                      className="w-2 h-2 bg-ink-mute rounded-full animate-bounce"
                      style={{ animationDelay: "0ms" }}
                    />
                    <span
                      className="w-2 h-2 bg-ink-mute rounded-full animate-bounce"
                      style={{ animationDelay: "150ms" }}
                    />
                    <span
                      className="w-2 h-2 bg-ink-mute rounded-full animate-bounce"
                      style={{ animationDelay: "300ms" }}
                    />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-line flex-shrink-0">
            <div className="flex items-center gap-2">
              <input
                type="text"
                aria-label="Message to Poko"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage(input);
                  }
                }}
                placeholder={isListening ? "Listening" : "Ask in any language"}
                disabled={isListening}
                className="min-w-0 flex-1 rounded-xl border border-line bg-paper px-3 py-2 text-base text-ink placeholder:text-ink-mute disabled:opacity-60 sm:text-sm"
              />
              <button
                type="button"
                onClick={() => setVoiceInputLang((lang) => (lang === "en-US" ? "ja-JP" : "en-US"))}
                disabled={isListening}
                className="flex-shrink-0 rounded-lg px-1.5 py-1 text-xs font-medium text-ink-mute hover:bg-ink/6 hover:text-ink transition-colors disabled:opacity-60"
                title={
                  voiceInputLang === "en-US"
                    ? "Microphone listens for English. Click for Japanese"
                    : "Microphone listens for Japanese. Click for English"
                }
                aria-label={
                  voiceInputLang === "en-US"
                    ? "Microphone language: English. Switch to Japanese"
                    : "Microphone language: Japanese. Switch to English"
                }
              >
                {voiceInputLang === "en-US" ? "EN" : "日本語"}
              </button>
              <Button
                data-quiet
                variant="ghost"
                size="icon"
                className={`w-9 h-9 flex-shrink-0 rounded-xl transition-colors ${
                  isListening
                    ? "bg-bad-tint text-bad"
                    : "text-ink-mute"
                }`}
                onClick={toggleVoiceInput}
                title={isListening ? "Stop recording" : "Speak"}
                aria-label={isListening ? "Stop recording" : "Speak"}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </Button>
              <Button
                size="icon"
                className="w-9 h-9 flex-shrink-0"
                aria-label="Send"
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || isLoading}
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            {isSpeaking && (
              <button
                onClick={stopSpeaking}
                className="mt-1.5 text-xs text-ink-soft hover:text-ink w-full text-center"
              >
                Speaking. Press to stop
              </button>
            )}
          </div>
        </div>
      )}

      {/* Above the bottom bar on phones, in the corner on wide screens */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-20 right-4 z-30 flex h-14 w-14 items-end justify-center overflow-hidden rounded-full border-2 border-ink bg-brand shadow-lg transition-transform hover:scale-105 lg:bottom-6 lg:right-6"
          title="Ask Poko"
          aria-label="Ask Poko, the AI helper"
        >
          <Poko className="w-12" />
        </button>
      )}
    </>
  );
}
