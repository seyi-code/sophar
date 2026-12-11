"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { MessageList, type ChatMessage } from "@/components/chat/MessageList";
import { ChatInput } from "@/components/chat/ChatInput";
import { KnowledgePanel } from "@/components/knowledge/KnowledgePanel";
import { Onboarding } from "@/components/onboarding/Onboarding";
import { UsageDashboard } from "@/components/billing/UsageDashboard";
import { VerticalSwitcher } from "@/components/workspace/VerticalSwitcher";
import { TeamPanel } from "@/components/team/TeamPanel";
import { EvalDashboard } from "@/components/eval/EvalDashboard";
import { UserMenu } from "@/components/auth/UserMenu";
import type { AgentStep, MessagePart, Citation } from "@/lib/db/schema";
import { BookOpen, Sparkles, Gauge } from "lucide-react";

type StreamEvent =
  | { type: "agent_step"; step: AgentStep }
  | { type: "token"; text: string }
  | { type: "citations"; citations: Citation[] }
  | { type: "parts"; parts: MessagePart[] }
  | { type: "error"; message: string }
  | { type: "done"; fullText: string }
  | { type: "chat_id"; chatId: string };

export default function HomePage() {
  const [orgId, setOrgId] = useState<string | null>(null);
  const [orgName, setOrgName] = useState("Workspace");
  const [vertical, setVertical] = useState("enterprise");
  const [chatId, setChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streamingSteps, setStreamingSteps] = useState<AgentStep[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [knowledgeOpen, setKnowledgeOpen] = useState(false);
  const [usageOpen, setUsageOpen] = useState(false);
  const [teamOpen, setTeamOpen] = useState(false);
  const [evalOpen, setEvalOpen] = useState(false);
  const [role, setRole] = useState<string | null>("owner");
  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const canTeam = role === "owner" || role === "admin";
  const canEval = role === "owner" || role === "admin";
  const canKnowledge = role !== "viewer";
  const canChat = role !== "viewer";

  useEffect(() => {
    try {
      const raw = localStorage.getItem("sophar.org");
      if (raw) {
        const parsed = JSON.parse(raw) as {
          id: string;
          name?: string;
          vertical?: string;
        };
        if (parsed.id) {
          setOrgId(parsed.id);
          if (parsed.name) setOrgName(parsed.name);
          if (parsed.vertical) setVertical(parsed.vertical);
        }
      }
    } catch {
      /* ignore */
    }
  }, []);

  // Load history for THIS vertical only; re-run when vertical changes
  useEffect(() => {
    if (!orgId) return;
    let cancelled = false;
    setChatId(null);
    setMessages([]);
    setStreamingSteps([]);

    (async () => {
      try {
        const res = await fetch(
          `/api/chat/history?organizationId=${encodeURIComponent(orgId)}&vertical=${encodeURIComponent(vertical)}`
        );
        const json = await res.json();
        const chats = json.chats || [];
        if (cancelled || !chats.length) return;
        const latest = chats[0];
        setChatId(latest.id);
        const mRes = await fetch(
          `/api/chat/history?organizationId=${encodeURIComponent(orgId)}&chatId=${encodeURIComponent(latest.id)}`
        );
        const mJson = await mRes.json();
        if (cancelled) return;
        const loaded = (mJson.messages || []).map(
          (m: {
            id: string;
            role: string;
            content: string;
            parts?: unknown;
            agentSteps?: unknown;
            citations?: unknown;
          }) => ({
            id: m.id,
            role: m.role as "user" | "assistant" | "system",
            content: m.content,
            parts: m.parts,
            agentSteps: m.agentSteps,
            citations: m.citations,
          })
        );
        if (loaded.length) setMessages(loaded);
      } catch {
        /* ignore */
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [orgId, vertical]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingSteps]);

  const handleOnboardingComplete = (id: string) => {
    setOrgId(id);
    try {
      const raw = localStorage.getItem("sophar.org");
      if (raw) {
        const parsed = JSON.parse(raw) as { name?: string; vertical?: string };
        if (parsed.name) setOrgName(parsed.name);
        if (parsed.vertical) setVertical(parsed.vertical);
      }
    } catch {
      /* ignore */
    }
  };

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsLoading(false);
  }, []);

  const send = useCallback(
    async (text: string) => {
      if (!orgId || !text.trim() || isLoading || !canChat) return;

      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content: text.trim(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setIsLoading(true);
      setStreamingSteps([]);

      const assistantId = `assistant-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        { id: assistantId, role: "assistant", content: "", parts: [], agentSteps: [] },
      ]);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch("/api/chat/stream", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [...messages, userMsg].map((m) => ({
              role: m.role,
              content: m.content,
            })),
            organizationId: orgId,
            vertical,
            chatId: chatId || undefined,
          }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          const errBody = await res.text();
          throw new Error(errBody || `Stream failed: ${res.status}`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let fullText = "";
        let citations: Citation[] = [];
        let parts: MessagePart[] = [];
        let steps: AgentStep[] = [];

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const rawLine = line.slice(6).trim();
            if (!rawLine || rawLine === "[DONE]") continue;
            try {
              const event = JSON.parse(rawLine) as StreamEvent;
              if (event.type === "chat_id") {
                setChatId(event.chatId);
              } else if (event.type === "agent_step") {
                steps = [...steps.filter((s) => s.agent !== event.step.agent), event.step];
                setStreamingSteps(steps);
              } else if (event.type === "token") {
                fullText += event.text;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId ? { ...m, content: fullText } : m
                  )
                );
              } else if (event.type === "citations") {
                citations = event.citations;
              } else if (event.type === "parts") {
                parts = event.parts;
              } else if (event.type === "done") {
                fullText = event.fullText || fullText;
              } else if (event.type === "error") {
                fullText += `\n\n[Error] ${event.message}`;
              }
            } catch {
              /* ignore */
            }
          }
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: fullText, parts, citations, agentSteps: steps }
              : m
          )
        );
        setStreamingSteps([]);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          const msg = err instanceof Error ? err.message : String(err);
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: m.content || `Error: ${msg}` }
                : m
            )
          );
        }
      } finally {
        setIsLoading(false);
        abortRef.current = null;
      }
    },
    [orgId, messages, isLoading, vertical, chatId, canChat]
  );

  if (!orgId) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="flex h-dvh flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border px-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sophar-600 text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold leading-none">Sophar</div>
            <div className="max-w-[40vw] truncate text-xs text-muted-foreground sm:max-w-none">
              {orgName}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <VerticalSwitcher
            organizationId={orgId}
            value={vertical}
            onChange={setVertical}
          />
          <button
            type="button"
            onClick={() => setUsageOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2 py-1.5 text-xs hover:bg-muted sm:px-3 sm:text-sm"
            title="Usage"
          >
            <Gauge className="h-4 w-4" />
            <span className="hidden sm:inline">Usage</span>
          </button>
          {canKnowledge && (
            <button
              type="button"
              onClick={() => setKnowledgeOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2 py-1.5 text-xs hover:bg-muted sm:px-3 sm:text-sm"
              title="Knowledge"
            >
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Knowledge</span>
            </button>
          )}
          {canTeam && (
            <button
              type="button"
              onClick={() => setTeamOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-border px-2 py-1.5 text-xs hover:bg-muted sm:px-3 sm:text-sm"
            >
              Team
            </button>
          )}
          {canEval && (
            <button
              type="button"
              onClick={() => setEvalOpen(true)}
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-border px-2 py-1.5 text-xs hover:bg-muted sm:px-3 sm:text-sm"
            >
              Eval
            </button>
          )}
          <UserMenu organizationId={orgId} onRole={setRole} />
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        {messages.length === 0 && !isLoading ? (
          <div className="mx-auto flex max-w-lg flex-col items-center px-4 pt-12 text-center sm:pt-24">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sophar-100 text-sophar-700">
              <Sparkles className="h-7 w-7" />
            </div>
            <h2 className="text-lg font-semibold capitalize sm:text-xl">
              {vertical.replaceAll("-", " ").replaceAll("_", " ")} assistant
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {canChat
                ? "Ask about policies, processes, or product behavior. Answers are grounded in this vertical\'s knowledge."
                : "You have view-only access. Switch account or ask an admin for chat permission."}
            </p>
          </div>
        ) : (
          <MessageList messages={messages} streamingSteps={streamingSteps} />
        )}
        <div ref={bottomRef} />
      </main>

      {canChat ? (
        <ChatInput onSubmit={send} onStop={stop} isLoading={isLoading} />
      ) : (
        <div className="border-t border-border px-4 py-3 text-center text-xs text-muted-foreground">
          Viewer role — chat disabled
        </div>
      )}

      <UsageDashboard
        organizationId={orgId}
        open={usageOpen}
        onClose={() => setUsageOpen(false)}
      />
      {canKnowledge && (
        <KnowledgePanel
          organizationId={orgId}
          open={knowledgeOpen}
          onClose={() => setKnowledgeOpen(false)}
          vertical={vertical}
        />
      )}
      {canTeam && (
        <TeamPanel
          organizationId={orgId}
          open={teamOpen}
          onClose={() => setTeamOpen(false)}
        />
      )}
      {canEval && (
        <EvalDashboard
          organizationId={orgId}
          open={evalOpen}
          onClose={() => setEvalOpen(false)}
        />
      )}
    </div>
  );
}
