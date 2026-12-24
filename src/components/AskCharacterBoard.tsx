"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { Bot, Send, Sparkles, Trash2, User, Zap } from "lucide-react";
import { CharacterForm, ChatMessage, DBCharacter } from "@/types/dragonball";

const DBZStage = dynamic(() => import("@/components/three/DBZStage"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center rounded-3xl bg-[#050814]">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-orange-500 border-t-sky-400" />
    </div>
  ),
});

interface AskCharacterBoardProps {
  characters: DBCharacter[];
  onSyncCenterStage?: (char: DBCharacter, form: CharacterForm) => void;
}

const SUGGESTED_QUESTIONS = [
  "Hey Goku, how does Ultra Instinct work in battle?",
  "Vegeta, tell me about your Ultra Ego form!",
  "How strong is Gohan in Beast Form?",
  "Frieza, what makes Black Frieza so terrifying?",
  "Piccolo, explain your Orange Piccolo transformation.",
];

export default function AskCharacterBoard({
  characters,
}: AskCharacterBoardProps) {
  const defaultGoku =
    characters.find((c) => c.name.toLowerCase() === "goku") || characters[0];

  const [chatChar, setChatChar] = useState<DBCharacter | null>(defaultGoku || null);
  const [chatForm, setChatForm] = useState<CharacterForm | null>(
    defaultGoku?.forms[0] || null
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [beamKey, setBeamKey] = useState(1);
  const [chatPowerActive, setChatPowerActive] = useState(false);
  const [chatBeamActive, setChatBeamActive] = useState(false);
  const [sessionId] = useState("dbz-universe-main");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chatChar && defaultGoku) {
      setChatChar(defaultGoku);
      setChatForm(defaultGoku.forms[0] || null);
    }
  }, [defaultGoku, chatChar]);

  // Load persisted Supabase chat history on mount
  useEffect(() => {
    fetch(`/api/chat?sessionId=${encodeURIComponent(sessionId)}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.messages) && data.messages.length > 0) {
          setMessages(data.messages);
        } else {
          setMessages([
            {
              id: "welcome-1",
              sessionId,
              role: "assistant",
              message:
                "Welcome to the Ask Character Live Board! Mention any fighter (Goku, Vegeta, Gohan, Frieza, Beerus, Broly...) or any transformation like Ultra Instinct, Ultra Ego, Super Saiyan Blue, or Beast Form—they will instantly appear beside the chat in 3D and answer you!",
              characterName: "Goku",
              formName: "Base Form",
              modelUsed: "OpenRouter / DBZ Scouter",
              createdAt: new Date().toISOString(),
            },
          ]);
        }
      })
      .catch(() => {});
  }, [sessionId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  async function handleSend(customPrompt?: string) {
    const text = (customPrompt ?? input).trim();
    if (!text || loading) return;

    if (!customPrompt) setInput("");

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sessionId,
      role: "user",
      message: text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          sessionId,
          activeCharacterId: chatChar?.id || null,
        }),
      });
      const data = await res.json();

      if (data.characterId) {
        const matchedChar = characters.find((c) => c.id === data.characterId);
        if (matchedChar) {
          setChatChar(matchedChar);
          const matchedForm =
            matchedChar.forms.find((f) => f.id === data.formId) ||
            matchedChar.forms.find(
              (f) => f.name.toLowerCase() === String(data.formName || "").toLowerCase()
            ) ||
            matchedChar.forms[0];
          setChatForm(matchedForm || null);
          setBeamKey((k) => k + 1);
          setChatPowerActive(true);
          setChatBeamActive(true);
        }
      }

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sessionId,
        role: "assistant",
        message: data.reply || "Energy interference detected—try asking again!",
        characterId: data.characterId,
        characterName: data.characterName,
        formName: data.formName,
        modelUsed: data.modelUsed,
        createdAt: data.createdAt || new Date().toISOString(),
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sessionId,
          role: "assistant",
          message: "Unable to reach the character comms relay. Please try again.",
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function handleClear() {
    await fetch(`/api/chat?sessionId=${encodeURIComponent(sessionId)}`, {
      method: "DELETE",
    }).catch(() => {});
    setMessages([]);
  }

  return (
    <section id="ask-character" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-xs font-hud uppercase tracking-[0.2em] text-sky-300">
            <Bot className="h-3.5 w-3.5 text-orange-400" />
            <span>OpenRouter AI + Dynamic 3D Avatar</span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-black text-white">
            ASK{" "}
            <span className="bg-gradient-to-r from-sky-400 to-orange-400 bg-clip-text text-transparent">
              CHARACTER
            </span>
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Mention any fighter or form (e.g., &ldquo;Goku Ultra Instinct&rdquo;, &ldquo;Vegeta Ultra Ego&rdquo;)—they manifest in 3D beside the chat and reply live.
          </p>
        </div>

        <button
          type="button"
          onClick={handleClear}
          className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300 hover:border-rose-400/40 hover:text-rose-200 transition cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Clear History</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT: Live 3D Character Avatar Beside Chat */}
        <motion.div
          layout
          className="lg:col-span-5 rounded-3xl glass-panel aura-border-gradient p-2.5 flex flex-col gap-2.5"
        >
          <div className="relative h-[340px] sm:h-[385px] w-full">
            {chatChar && chatForm && (
              <DBZStage
                characterName={chatChar.name}
                formName={chatForm.name}
                race={chatChar.race}
                imageUrl={chatForm.image || chatChar.image}
                powerActive={chatPowerActive}
                beamActive={chatBeamActive}
                beamKey={beamKey}
                variant="chat"
                onBeamComplete={() => {
                  setChatBeamActive(false);
                  setChatPowerActive(false);
                }}
              />
            )}
          </div>

          {chatChar && chatForm && (
            <div className="rounded-2xl border border-white/15 bg-black/75 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] font-hud uppercase tracking-wider text-orange-300 flex items-center gap-1">
                  <Zap className="h-3 w-3" />
                  <span>Live Responder Manifested</span>
                </div>
                <div className="truncate font-display text-base font-bold text-white">
                  {chatChar.name}{" "}
                  <span className="text-xs font-semibold text-sky-300">
                    • {chatForm.name}
                  </span>
                </div>
              </div>
              <span
                className="h-3 w-3 rounded-full shrink-0"
                style={{ backgroundColor: chatForm.auraPrimary }}
              />
            </div>
          )}
        </motion.div>

        {/* RIGHT: Live Chat Board */}
        <div className="lg:col-span-7 rounded-3xl glass-panel p-4 sm:p-5 flex flex-col h-[465px] sm:h-[465px]">
          {/* Quick Suggested Prompts */}
          <div className="mb-3 flex items-center gap-2 overflow-x-auto pb-2 border-b border-white/10">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 hover:border-orange-400/50 hover:bg-orange-500/10 hover:text-white transition cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Messages Stream */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-3 pr-1">
            {messages.map((m) => {
              const isUser = m.role === "user";
              return (
                <div
                  key={m.id}
                  className={`flex items-start gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}
                >
                  {!isUser && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500/30 to-sky-500/30 border border-orange-400/40">
                      <Sparkles className="h-4 w-4 text-orange-300" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      isUser
                        ? "bg-gradient-to-r from-orange-500/25 to-sky-500/25 border border-sky-400/40 text-white"
                        : "bg-white/[0.04] border border-white/10 text-slate-200"
                    }`}
                  >
                    {!isUser && m.characterName && (
                      <div className="mb-1 flex flex-wrap items-center gap-2 text-[11px] font-hud uppercase tracking-wider">
                        <span className="font-bold text-orange-300">{m.characterName}</span>
                        {m.formName && (
                          <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-sky-300">
                            {m.formName}
                          </span>
                        )}
                        {m.modelUsed && (
                          <span className="text-slate-500 ml-auto">{m.modelUsed}</span>
                        )}
                      </div>
                    )}
                    <div className="whitespace-pre-wrap">{m.message}</div>
                  </div>

                  {isUser && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-500/20 border border-sky-400/40">
                      <User className="h-4 w-4 text-sky-300" />
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-sky-300 font-hud uppercase tracking-wider pl-10">
                <span className="h-2 w-2 rounded-full bg-orange-400 animate-bounce" />
                <span className="h-2 w-2 rounded-full bg-sky-400 animate-bounce [animation-delay:0.15s]" />
                <span>Channeling Ki &amp; OpenRouter intelligence...</span>
              </div>
            )}
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="mt-3 flex items-center gap-2 pt-3 border-t border-white/10"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Goku, Vegeta Ultra Ego, Gohan Beast, Frieza..."
              className="flex-1 rounded-xl border border-white/15 bg-black/60 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-orange-400/60 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-sky-500 px-5 py-3 text-sm font-bold text-white shadow-[0_0_24px_rgba(0,168,255,0.35)] hover:brightness-110 transition cursor-pointer disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Ask</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
