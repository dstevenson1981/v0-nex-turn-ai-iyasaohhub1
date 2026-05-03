"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { SendHorizonal, Sparkles } from "lucide-react";
import { ToolCard, ToolEvent } from "@/components/tool-cards";

const SUPPORT_EMAIL = "support@northwind.example";

type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  content: string;
  toolEvent?: ToolEvent;
};

const suggestedActions = ["Track my order", "Start a return", "Report a problem"];

const initialMessage =
  "Hi, I'm Northwind's support assistant. I can help with tracking, returns, exchanges, and damaged items. What's your order number and email?";

function createId() {
  return Math.random().toString(36).slice(2);
}

export function ChatPanel() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: initialMessage,
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const transcript = useMemo(
    () =>
      messages
        .filter((message) => message.content.trim().length > 0)
        .map(({ role, content }) => ({ role, content })),
    [messages],
  );

  async function sendMessage(content: string) {
    const trimmed = content.trim();
    if (!trimmed || isLoading) return;

    const userMessage: ChatMessage = {
      id: createId(),
      role: "user",
      content: trimmed,
    };

    setMessages((current) => [...current, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...transcript, { role: "user", content: trimmed }],
        }),
      });

      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload.error ?? "The assistant could not respond.");
      }

      await readAssistantStream(response);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : `Something went wrong. Please email ${SUPPORT_EMAIL}.`;

      setMessages((current) => [
        ...current,
        {
          id: createId(),
          role: "assistant",
          content: `${message} You can also email ${SUPPORT_EMAIL} for help.`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  async function readAssistantStream(response: Response) {
    const reader = response.body?.getReader();

    if (!reader) {
      throw new Error("The assistant response was empty.");
    }

    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        handleStreamLine(line);
      }
    }

    if (buffer.trim()) {
      handleStreamLine(buffer);
    }
  }

  function handleStreamLine(line: string) {
    if (!line.trim()) return;

    const event = JSON.parse(line) as
      | { type: "message"; content: string }
      | { type: "tool"; event: ToolEvent }
      | { type: "error"; error: string }
      | { type: "done" };

    if (event.type === "message" && event.content.trim()) {
      setMessages((current) => [
        ...current,
        { id: createId(), role: "assistant", content: event.content },
      ]);
    }

    if (event.type === "tool") {
      setMessages((current) => [
        ...current,
        { id: createId(), role: "assistant", content: "", toolEvent: event.event },
      ]);
    }

    if (event.type === "error") {
      throw new Error(event.error);
    }
  }

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  return (
    <section className="flex h-[min(760px,calc(100vh-3rem))] w-full max-w-[500px] flex-col overflow-hidden rounded-[2rem] border bg-card shadow-soft">
      <header className="border-b px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Northwind Apparel
            </p>
            <h1 className="text-lg font-semibold">Post-purchase support</h1>
          </div>
        </div>
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5">
        {messages.map((message) => (
          <div
            key={message.id}
            className={
              message.role === "user"
                ? "ml-auto max-w-[82%] rounded-3xl bg-primary px-4 py-3 text-sm leading-6 text-primary-foreground"
                : "mr-auto max-w-[92%]"
            }
          >
            {message.content ? (
              <div
                className={
                  message.role === "assistant"
                    ? "rounded-3xl bg-muted px-4 py-3 text-sm leading-6"
                    : ""
                }
              >
                {message.content}
              </div>
            ) : null}
            {message.toolEvent ? <ToolCard event={message.toolEvent} /> : null}
          </div>
        ))}

        {messages.length === 1 ? (
          <div className="flex flex-wrap gap-2">
            {suggestedActions.map((action) => (
              <button
                key={action}
                type="button"
                onClick={() => void sendMessage(action)}
                className="rounded-full border bg-white px-3 py-2 text-sm font-medium text-foreground transition hover:border-primary hover:text-primary"
              >
                {action}
              </button>
            ))}
          </div>
        ) : null}

        {isLoading ? (
          <div className="mr-auto inline-flex items-center gap-2 rounded-full bg-muted px-4 py-3 text-sm text-muted-foreground">
            <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
            Checking the order...
          </div>
        ) : null}

        <div ref={scrollRef} />
      </div>

      <form onSubmit={handleSubmit} className="border-t bg-white p-3">
        <div className="flex items-end gap-2 rounded-3xl border bg-muted p-2">
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
            placeholder="Type your order number, email, and what you need..."
            rows={1}
            className="max-h-28 flex-1 resize-none bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            disabled={isLoading || input.trim().length === 0}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Send message"
          >
            <SendHorizonal className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </section>
  );
}
