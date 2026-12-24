"use client";

import React, { useMemo, useRef, useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  ChevronRight,
  Flame,
  Heart,
  RefreshCw,
  Search,
  Sparkles,
  Zap,
} from "lucide-react";
import { CharacterForm, DBCharacter } from "@/types/dragonball";

interface NavbarProps {
  characters: DBCharacter[];
  activeCharacter: DBCharacter | null;
  activeForm: CharacterForm | null;
  favouritesCount: number;
  isSyncing: boolean;
  sourceMode: string;
  onSelectForm: (char: DBCharacter, form: CharacterForm) => void;
  onSyncRoster: () => void;
  onShowFavourites: () => void;
}

export default function Navbar({
  characters,
  activeCharacter,
  activeForm,
  favouritesCount,
  isSyncing,
  sourceMode,
  onSelectForm,
  onSyncRoster,
  onShowFavourites,
}: NavbarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [charQuery, setCharQuery] = useState("");
  const [expandedChar, setExpandedChar] = useState<DBCharacter | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeCharacter && !expandedChar) {
      setExpandedChar(activeCharacter);
    }
  }, [activeCharacter, expandedChar]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const filteredChars = useMemo(() => {
    const q = charQuery.trim().toLowerCase();
    if (!q) return characters;
    return characters.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.race.toLowerCase().includes(q) ||
        c.forms.some((f) => f.name.toLowerCase().includes(q))
    );
  }, [characters, charQuery]);

  const previewChar = expandedChar || filteredChars[0] || activeCharacter;

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-50 border-b border-white/10 bg-[#040711]/85 backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <a href="#top" className="flex items-center gap-3 group">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-sky-500 p-[1px] shadow-[0_0_24px_rgba(255,107,0,0.45)]">
            <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-[#050814]">
              <Flame className="h-5 w-5 text-orange-400 group-hover:scale-110 transition-transform" />
            </div>
          </div>
          <div>
            <div className="font-display text-base sm:text-lg font-extrabold tracking-wider bg-gradient-to-r from-orange-400 via-amber-200 to-sky-400 bg-clip-text text-transparent">
              DBZ UNIVERSE
            </div>
            <div className="font-hud text-[11px] uppercase tracking-[0.2em] text-slate-400">
              {characters.length} Fighters • {sourceMode === "supabase-db" ? "Supabase Live" : "API Synced"}
            </div>
          </div>
        </a>

        {/* Primary Nav Links + Characters Mega Dropdown */}
        <nav className="flex items-center gap-1.5 sm:gap-3">
          <div className="relative">
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              className={`flex items-center gap-2 rounded-xl px-3.5 py-2 font-hud text-sm sm:text-base font-bold uppercase tracking-wider transition-all cursor-pointer ${
                dropdownOpen
                  ? "bg-gradient-to-r from-orange-500/25 to-sky-500/25 text-white border border-orange-400/50 shadow-[0_0_24px_rgba(255,107,0,0.3)]"
                  : "bg-white/5 text-slate-100 hover:bg-white/10 border border-white/10"
              }`}
            >
              <Sparkles className="h-4 w-4 text-orange-400" />
              <span>Characters</span>
              <span className="hidden sm:inline-flex rounded-md bg-sky-500/20 px-1.5 py-0.5 text-[11px] text-sky-300 border border-sky-400/30">
                {characters.length}
              </span>
              <ChevronDown
                className={`h-4 w-4 text-slate-300 transition-transform ${
                  dropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {dropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: 0.18 }}
                  className="fixed left-3 right-3 top-[68px] sm:absolute sm:left-0 sm:right-auto sm:top-[calc(100%+10px)] sm:w-[700px] md:w-[780px] rounded-2xl glass-panel aura-border-gradient p-4 shadow-[0_30px_90px_rgba(0,0,0,0.9)] z-50"
                >
                  {/* Search inside Characters Dropdown */}
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div className="relative flex-1 min-w-[220px]">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={charQuery}
                        onChange={(e) => setCharQuery(e.target.value)}
                        placeholder={`Filter all ${characters.length} Dragon Ball characters or forms...`}
                        className="w-full rounded-xl border border-white/10 bg-black/50 py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none"
                      />
                    </div>
                    <div className="text-xs font-hud uppercase tracking-wider text-slate-400">
                      Click Character → Pick Form → 15s 3D Blast
                    </div>
                  </div>

                  {/* Two-column Character -> Forms selector */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 max-h-[64vh] md:max-h-[430px]">
                    {/* Column 1: All 100+ Characters */}
                    <div className="md:col-span-6 overflow-y-auto pr-1 space-y-1 max-h-[220px] md:max-h-[420px]">
                      {filteredChars.length === 0 ? (
                        <div className="py-8 text-center text-sm text-slate-400">
                          No fighter matched &ldquo;{charQuery}&rdquo;.
                        </div>
                      ) : (
                        filteredChars.map((char) => {
                          const isSelected = previewChar?.id === char.id;
                          return (
                            <button
                              key={char.id}
                              type="button"
                              onClick={() => setExpandedChar(char)}
                              className={`w-full flex items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-all cursor-pointer ${
                                isSelected
                                  ? "bg-gradient-to-r from-orange-500/20 to-sky-500/20 border border-orange-400/40 text-white"
                                  : "hover:bg-white/5 border border-transparent text-slate-300"
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <img
                                  src={
                                    char.image
                                      ? `/api/image-proxy?url=${encodeURIComponent(char.image)}`
                                      : ""
                                  }
                                  alt={char.name}
                                  className="h-9 w-9 rounded-lg object-contain bg-slate-900/90 border border-white/10 shrink-0"
                                  loading="lazy"
                                />
                                <div className="min-w-0">
                                  <div className="truncate text-sm font-semibold">{char.name}</div>
                                  <div className="truncate text-[11px] text-slate-400">
                                    {char.race} • {char.forms.length}{" "}
                                    {char.forms.length === 1 ? "Form" : "Forms"}
                                  </div>
                                </div>
                              </div>
                              <ChevronRight
                                className={`h-4 w-4 shrink-0 ${
                                  isSelected ? "text-orange-400" : "text-slate-500"
                                }`}
                              />
                            </button>
                          );
                        })
                      )}
                    </div>

                    {/* Column 2: All Forms of Clicked Character */}
                    <div className="md:col-span-6 rounded-xl border border-white/10 bg-black/40 p-3 overflow-y-auto max-h-[240px] md:max-h-[420px]">
                      {previewChar ? (
                        <>
                          <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2">
                            <div>
                              <div className="font-display text-sm font-bold text-white">
                                {previewChar.name}
                              </div>
                              <div className="text-[11px] text-sky-400 font-hud uppercase tracking-wider">
                                Select Form to Summon in 3D (15s)
                              </div>
                            </div>
                            <span className="rounded-full bg-orange-500/20 border border-orange-400/30 px-2 py-0.5 text-[11px] font-semibold text-orange-300">
                              {previewChar.forms.length} Forms
                            </span>
                          </div>

                          <div className="space-y-2">
                            {previewChar.forms.map((form) => {
                              const isCurrent =
                                activeCharacter?.id === previewChar.id &&
                                activeForm?.id === form.id;
                              return (
                                <button
                                  key={form.id}
                                  type="button"
                                  onClick={() => {
                                    onSelectForm(previewChar, form);
                                    setDropdownOpen(false);
                                  }}
                                  className={`group w-full flex items-center justify-between gap-2 rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                                    isCurrent
                                      ? "border-sky-400/60 bg-sky-500/15 shadow-[0_0_20px_rgba(0,168,255,0.25)]"
                                      : "border-white/10 bg-white/[0.03] hover:border-orange-400/50 hover:bg-orange-500/10"
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <span
                                      className="h-3.5 w-3.5 rounded-full shrink-0 shadow-lg"
                                      style={{
                                        background: `linear-gradient(135deg, ${form.auraPrimary}, ${form.auraSecondary})`,
                                        boxShadow: `0 0 12px ${form.auraPrimary}`,
                                      }}
                                    />
                                    <div className="min-w-0">
                                      <div className="truncate text-sm font-semibold text-white group-hover:text-orange-200">
                                        {form.name}
                                      </div>
                                      <div className="truncate text-[11px] text-slate-400">
                                        Ki: {form.ki} • {form.blastName}
                                      </div>
                                    </div>
                                  </div>
                                  <span className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-orange-500/20 to-sky-500/20 px-2 py-1 text-[11px] font-bold text-orange-300 border border-orange-400/30 shrink-0">
                                    <Zap className="h-3 w-3" />
                                    3D
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </>
                      ) : (
                        <div className="py-12 text-center text-sm text-slate-400">
                          Click any character on the left to inspect their transformations.
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <a
            href="#ask-character"
            className="hidden md:inline-flex rounded-xl px-3 py-2 font-hud text-sm font-semibold uppercase tracking-wider text-slate-300 hover:bg-white/5 hover:text-white transition"
          >
            Ask Character
          </a>
          <a
            href="#top-10"
            className="hidden lg:inline-flex rounded-xl px-3 py-2 font-hud text-sm font-semibold uppercase tracking-wider text-slate-300 hover:bg-white/5 hover:text-white transition"
          >
            Top 10
          </a>
          <a
            href="#profile"
            className="hidden lg:inline-flex rounded-xl px-3 py-2 font-hud text-sm font-semibold uppercase tracking-wider text-slate-300 hover:bg-white/5 hover:text-white transition"
          >
            Profile
          </a>
          <a
            href="#news"
            className="hidden md:inline-flex rounded-xl px-3 py-2 font-hud text-sm font-semibold uppercase tracking-wider text-slate-300 hover:bg-white/5 hover:text-white transition"
          >
            News
          </a>

          <button
            type="button"
            onClick={onShowFavourites}
            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-rose-400/40 hover:bg-rose-500/10 transition cursor-pointer"
            title="View Favourites"
          >
            <Heart className="h-4 w-4 text-rose-400 fill-rose-400/40" />
            <span className="hidden sm:inline">Favourites</span>
            <span className="rounded-full bg-rose-500/20 px-1.5 py-0.5 text-[11px] text-rose-200">
              {favouritesCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onSyncRoster}
            disabled={isSyncing}
            className="hidden sm:flex items-center gap-1.5 rounded-xl border border-sky-400/30 bg-sky-500/10 px-3 py-2 text-xs font-semibold text-sky-300 hover:bg-sky-500/20 transition cursor-pointer disabled:opacity-50"
            title="Re-sync all 100+ fighters from Dragon Ball API into Supabase"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`} />
            <span>{isSyncing ? "Syncing..." : "Sync API"}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
