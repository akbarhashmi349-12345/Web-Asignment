"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Crown, Heart, Search, Trophy, Users, Zap } from "lucide-react";
import { CharacterForm, DBCharacter } from "@/types/dragonball";

interface TopStrongestAndRosterProps {
  characters: DBCharacter[];
  favourites: number[];
  rosterTab: string;
  onChangeRosterTab: (tab: string) => void;
  onSelectForm: (char: DBCharacter, form: CharacterForm) => void;
  onToggleFavourite: (charId: number) => void;
}

const RACE_TABS = [
  "All",
  "Favourites",
  "Saiyan",
  "God/Angel",
  "Frieza Race",
  "Android",
  "Namekian",
  "Human",
];

export default function TopStrongestAndRoster({
  characters,
  favourites,
  rosterTab,
  onChangeRosterTab,
  onSelectForm,
  onToggleFavourite,
}: TopStrongestAndRosterProps) {
  const [rosterSearch, setRosterSearch] = useState("");
  const [visibleLimit, setVisibleLimit] = useState(24);

  const top10Strongest = useMemo(() => {
    return [...characters]
      .sort((a, b) => b.powerScore - a.powerScore)
      .slice(0, 10);
  }, [characters]);

  const filteredRoster = useMemo(() => {
    const q = rosterSearch.trim().toLowerCase();
    return characters.filter((c) => {
      if (rosterTab === "Favourites" && !favourites.includes(c.id)) return false;
      if (rosterTab === "God/Angel") {
        const r = c.race.toLowerCase();
        if (!r.includes("god") && !r.includes("angel") && !r.includes("omni") && !r.includes("kai")) {
          return false;
        }
      } else if (rosterTab !== "All" && rosterTab !== "Favourites") {
        if (!c.race.toLowerCase().includes(rosterTab.toLowerCase().split(" ")[0])) {
          return false;
        }
      }

      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.race.toLowerCase().includes(q) ||
        c.affiliation.toLowerCase().includes(q) ||
        c.forms.some((f) => f.name.toLowerCase().includes(q))
      );
    });
  }, [characters, favourites, rosterTab, rosterSearch]);

  const displayedRoster = filteredRoster.slice(0, visibleLimit);

  return (
    <>
      {/* TOP 10 STRONGEST SECTION */}
      <section id="top-10" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-hud uppercase tracking-[0.2em] text-amber-300">
              <Trophy className="h-3.5 w-3.5 text-orange-400" />
              <span>Multiverse Power Leaderboard</span>
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-black text-white">
              TOP 10{" "}
              <span className="bg-gradient-to-r from-amber-300 via-orange-400 to-sky-400 bg-clip-text text-transparent">
                STRONGEST
              </span>
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Click any ranked warrior to summon their peak form in 3D for 15 seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {top10Strongest.map((char, index) => {
            const peakForm =
              [...char.forms].sort((a, b) => b.powerScore - a.powerScore)[0] ||
              char.forms[0];
            const isTop3 = index < 3;
            return (
              <motion.div
                key={char.id}
                whileHover={{ scale: 1.01 }}
                onClick={() => onSelectForm(char, peakForm)}
                className={`group flex items-center justify-between gap-4 rounded-2xl p-4 cursor-pointer transition-all glass-panel ${
                  isTop3
                    ? "aura-border-gradient shadow-[0_0_30px_rgba(255,107,0,0.16)]"
                    : "hover:border-sky-400/40"
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-base font-black ${
                      index === 0
                        ? "bg-gradient-to-br from-amber-300 to-orange-500 text-black shadow-[0_0_20px_rgba(251,191,36,0.6)]"
                        : index === 1
                          ? "bg-gradient-to-br from-slate-200 to-sky-400 text-black"
                          : index === 2
                            ? "bg-gradient-to-br from-orange-400 to-rose-500 text-white"
                            : "bg-white/5 text-slate-300 border border-white/10"
                    }`}
                  >
                    {index === 0 ? <Crown className="h-5 w-5" /> : `#${index + 1}`}
                  </div>

                  <img
                    src={
                      char.image
                        ? `/api/image-proxy?url=${encodeURIComponent(char.image)}`
                        : ""
                    }
                    alt={char.name}
                    className="h-14 w-14 rounded-xl object-contain bg-slate-950/80 border border-white/10 shrink-0"
                    loading="lazy"
                  />

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate font-display text-base font-bold text-white group-hover:text-orange-300 transition-colors">
                        {char.name}
                      </h3>
                      <span className="text-[11px] rounded bg-white/10 px-1.5 py-0.5 text-slate-300">
                        {char.race}
                      </span>
                    </div>
                    <div className="truncate text-xs text-sky-300 font-medium">
                      Peak: {peakForm?.name}
                    </div>
                    <div className="truncate text-[11px] text-slate-400">
                      Max Ki: {char.maxKi}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavourite(char.id);
                    }}
                    className="rounded-lg border border-white/10 bg-white/5 p-2 hover:border-rose-400/40 cursor-pointer"
                    title="Toggle Favourite"
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        favourites.includes(char.id)
                          ? "fill-rose-400 text-rose-400"
                          : "text-slate-400"
                      }`}
                    />
                  </button>
                  <span className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-orange-500/20 to-sky-500/20 border border-orange-400/30 px-3 py-2 text-xs font-bold text-orange-200">
                    <Zap className="h-3.5 w-3.5" />
                    3D
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ALL 100+ CHARACTERS & FAVOURITES ROSTER */}
      <section id="roster" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-xs font-hud uppercase tracking-[0.2em] text-sky-300">
              <Users className="h-3.5 w-3.5 text-orange-400" />
              <span>Complete Multiverse Archive</span>
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-black text-white">
              ALL {characters.length}+{" "}
              <span className="bg-gradient-to-r from-orange-400 to-sky-400 bg-clip-text text-transparent">
                FIGHTERS &amp; FAVOURITES
              </span>
            </h2>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={rosterSearch}
              onChange={(e) => {
                setRosterSearch(e.target.value);
                setVisibleLimit(24);
              }}
              placeholder="Filter roster by name, race, form..."
              className="w-full rounded-xl border border-white/15 bg-black/60 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none"
            />
          </div>
        </div>

        {/* Category / Favourites Filter Pills */}
        <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-2">
          {RACE_TABS.map((tab) => {
            const active = rosterTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  onChangeRosterTab(tab);
                  setVisibleLimit(24);
                }}
                className={`shrink-0 flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-hud font-bold uppercase tracking-wider transition cursor-pointer border ${
                  active
                    ? "bg-gradient-to-r from-orange-500/30 to-sky-500/30 border-orange-400/60 text-white"
                    : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
                }`}
              >
                {tab === "Favourites" && (
                  <Heart className="h-3.5 w-3.5 text-rose-400 fill-rose-400" />
                )}
                <span>{tab}</span>
                {tab === "Favourites" && (
                  <span className="rounded bg-rose-500/30 px-1.5 text-[10px] text-rose-200">
                    {favourites.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {displayedRoster.length === 0 ? (
          <div className="rounded-3xl glass-panel p-12 text-center text-slate-400">
            {rosterTab === "Favourites"
              ? "You haven't favourited any fighters yet. Click the heart icon on any character to save them here!"
              : "No characters match your current filter."}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {displayedRoster.map((char) => {
                const isFav = favourites.includes(char.id);
                return (
                  <div
                    key={char.id}
                    className="rounded-2xl glass-panel p-4 flex flex-col justify-between gap-3 hover:border-orange-400/40 transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={
                            char.image
                              ? `/api/image-proxy?url=${encodeURIComponent(char.image)}`
                              : ""
                          }
                          alt={char.name}
                          className="h-14 w-14 rounded-xl object-contain bg-slate-950/80 border border-white/10 shrink-0"
                          loading="lazy"
                        />
                        <div className="min-w-0">
                          <h3 className="truncate font-display text-sm font-bold text-white">
                            {char.name}
                          </h3>
                          <div className="text-[11px] text-sky-300">{char.race}</div>
                          <div className="text-[11px] text-slate-400 truncate">
                            Max Ki: {char.maxKi}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleFavourite(char.id)}
                        className="rounded-lg p-1.5 border border-white/10 bg-white/5 hover:border-rose-400/50 cursor-pointer shrink-0"
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            isFav ? "fill-rose-400 text-rose-400" : "text-slate-400"
                          }`}
                        />
                      </button>
                    </div>

                    {/* Clickable Forms */}
                    <div className="flex flex-wrap gap-1.5">
                      {char.forms.slice(0, 4).map((form) => (
                        <button
                          key={form.id}
                          type="button"
                          onClick={() => {
                            onSelectForm(char, form);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px] text-slate-200 hover:border-orange-400/50 hover:bg-orange-500/15 transition cursor-pointer truncate max-w-[140px]"
                          title={`Summon ${char.name} (${form.name}) in 3D`}
                        >
                          {form.name}
                        </button>
                      ))}
                      {char.forms.length > 4 && (
                        <span className="rounded-lg bg-sky-500/10 px-2 py-1 text-[11px] text-sky-300">
                          +{char.forms.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {visibleLimit < filteredRoster.length && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleLimit((v) => v + 24)}
                  className="rounded-xl border border-sky-400/40 bg-sky-500/15 px-6 py-3 text-sm font-hud font-bold uppercase tracking-wider text-sky-200 hover:bg-sky-500/25 transition cursor-pointer"
                >
                  Load More Fighters ({filteredRoster.length - visibleLimit} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
