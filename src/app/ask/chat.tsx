"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { maxHistory, maxQuestion, type ChatMessage, type ChatReply } from "@/lib/chat/types";

type Turn = { question: string; reply: ChatReply };
const suggestions = [
  "How can I build a habit of daily prayer?",
  "What does fiqh cover in everyday life?",
  "What can I study as a new Muslim?",
];

export function Chat() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const active = useRef<AbortController | null>(null);
  const lastReply = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => () => { active.current?.abort(); }, []);
  useEffect(() => {
    if (turns.length) lastReply.current?.scrollIntoView({ block: "nearest" });
  }, [turns]);

  async function send(value: string) {
    const question = value.trim();
    if (!question || active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setError("");
    setPending(question);
    setInput("");
    const history: ChatMessage[] = turns.slice(-maxHistory / 2).flatMap(({ question, reply }) => [
      { role: "user", content: question }, { role: "assistant", content: reply.answer.slice(0, 4000) },
    ]);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, history }),
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      if (!response.ok) {
        const message = response.status === 429 ? "Please wait a minute and try again." : "Your question couldn’t be sent. Please try again.";
        throw new Error(message);
      }
      const reply: ChatReply = await response.json();
      setTurns((previous) => [...previous, { question, reply }]);
    } catch (error) {
      if (controller.signal.aborted) return;
      setError(error instanceof TypeError ? "Couldn’t reach the chat. Check your connection and try again." : error instanceof Error ? error.message : "Please try again.");
      setInput(question);
    } finally {
      if (!controller.signal.aborted) {
        active.current = null;
        setPending("");
      }
    }
  }

  return (
    <section aria-label="Conversation" className="card mt-7 overflow-hidden">
      <div className="p-5 sm:p-7">
        {!turns.length && !pending && (
          <div>
            <h2 className="font-serif text-2xl">What would you like to ask?</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {suggestions.map((question) => (
                <button key={question} type="button" onClick={() => void send(question)} className="rounded-xl border border-line px-3 py-2 text-start text-sm text-green hover:bg-green-tint">
                  {question}
                </button>
              ))}
            </div>
          </div>
        )}
        <div role="log" aria-label="Messages" aria-live="polite" className="space-y-6">
          {turns.map(({ question, reply }, i) => (
            <div key={i} ref={i === turns.length - 1 ? lastReply : undefined} className="space-y-4">
              <p dir="auto" className="ms-auto w-fit max-w-[90%] whitespace-pre-wrap rounded-2xl bg-green-tint px-4 py-3 text-start wrap-anywhere">{question}</p>
              <div>
                <p className="mb-1 text-xs font-semibold text-green">{reply.mode === "library" ? "Library excerpts" : "Ask AllahCall"}</p>
                <p dir="auto" className="whitespace-pre-wrap text-start leading-relaxed wrap-anywhere">{reply.answer}</p>
                {reply.sources.length > 0 && <ul aria-label="Sources" className="mt-3 space-y-1 border-s-2 border-line ps-3 text-sm">
                  {reply.sources.map((source) => <li key={source.number}><a className="text-green underline underline-offset-2" href={source.url} target="_blank" rel="noopener noreferrer">[{source.number}] {source.title}</a></li>)}
                </ul>}
              </div>
            </div>
          ))}
          {pending && <div className="space-y-3">
            <p dir="auto" className="ms-auto w-fit max-w-[90%] whitespace-pre-wrap rounded-2xl bg-green-tint px-4 py-3 text-start wrap-anywhere">{pending}</p>
            <p role="status" className="text-sm text-muted">Looking through the library…</p>
          </div>}
        </div>
      </div>
      <form className="border-t border-line p-5 sm:p-7" onSubmit={(event) => { event.preventDefault(); void send(input); }}>
        <label htmlFor="ask-question" className="text-sm font-semibold">Your question</label>
        <textarea id="ask-question" ref={field} value={input} dir="auto" rows={3} maxLength={maxQuestion}
          disabled={!!pending} onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          className="mt-2 block w-full resize-y rounded-xl border border-line bg-canvas px-4 py-3 text-base"
          placeholder="Write a question in your language…" aria-describedby="chat-privacy" />
        <p id="chat-privacy" className="mt-2 text-xs text-muted">AI providers process your messages. Leave out private details. <Link href="/privacy" className="underline">Privacy policy</Link></p>
        {error && <p role="alert" className="mt-2 text-sm font-semibold">{error}</p>}
        <div className="mt-4 flex items-center justify-between gap-3">
          <button type="submit" disabled={!!pending || !input.trim()} className="min-h-11 rounded-xl bg-brand px-5 text-sm font-semibold text-white disabled:opacity-50">Send question</button>
          {!!turns.length && <button type="button" disabled={!!pending} onClick={() => {
            setTurns([]); setError(""); setInput(""); field.current?.focus();
          }} className="min-h-11 text-sm font-medium text-green underline">New conversation</button>}
        </div>
      </form>
    </section>
  );
}
