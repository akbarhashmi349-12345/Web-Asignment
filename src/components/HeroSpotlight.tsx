"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  Flame,
  Heart,
  Power,
  Search,
  ShieldAlert,
  Sparkles,
  Zap,
} from "lucide-react";
import { CharacterForm, DBCharacter } from "@/types/dragonball";
import { resolveAuraConfig } from "@/lib/aura";
import { resolveSignatureMove } from "@/lib/signature-moves";

const DBZStage = dynamic(() => import("@/components/three/DBZStage"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center rounded-3xl bg-[#050814]">
      <div className="flex flex-col items-center gap-3">
        <div className="h-12 w-12 animate-spin rounded-full border-2 border-orange-500 border-t-sky-400" />
        <span className="font-hud text-sm uppercase tracking-widest text-slate-400">
          Initializing 3D Ki Engine...
        </span>
      </div>
    </div>
  ),
});

interface HeroSpotlightProps {
  characters: DBCharacter[];
  activeCharacter: DBCharacter;
  activeForm: CharacterForm;
  powerActive: boolean;
  powerLevel: number;
  beamActive: boolean;
  beamKey: number;
  isFavourite: boolean;
  onSelectForm: (char: DBCharacter, form: CharacterForm) => void;
  onTriggerPowerUp: () => void;
  onTriggerBeam: () => void;
  onBeamComplete: () => void;
  onToggleFavourite: (charId: number) => void;
}

export default function HeroSpotlight({
  characters,
  activeCharacter,
  activeForm,
  powerActive,
  powerLevel,
  beamActive,
  beamKey,
  isFavourite,
  onSelectForm,
  onTriggerPowerUp,
  onTriggerBeam,
  onBeamComplete,
  onToggleFavourite,
}: HeroSpotlightProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const aura = useMemo(
    () => resolveAuraConfig(activeCharacter.name, activeForm.name, activeCharacter.race),
    [activeCharacter.name, activeForm.name, activeCharacter.race]
  );

  const move = useMemo(
    () => resolveSignatureMove(activeCharacter.name, activeForm.name, activeCharacter.race),
    [activeCharacter.name, activeForm.name, activeCharacter.race]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { char: DBCharacter; form: CharacterForm }[] = [];
    for (const c of characters) {
      if (c.name.toLowerCase().includes(q) || c.race.toLowerCase().includes(q)) {
        results.push({ char: c, form: c.forms[c.forms.length - 1] || c.forms[0] });
      } else {
        const matchedForm = c.forms.find((f) => f.name.toLowerCase().includes(q));
        if (matchedForm) {
          results.push({ char: c, form: matchedForm });
        }
      }
      if (results.length >= 10) break;
    }
    return results;
  }, [searchQuery, characters]);

  const statusHeading = beamActive
    ? `${move.moveName.toUpperCase()} — FIRING!`
    : powerActive
      ? "POWER-UP AURA ACTIVE"
      : "STANDBY PORTRAIT";

  return (
    <section id="top" className="relative mx-auto max-w-7xl px-4 pt-6 pb-12 sm:px-6">
      {/* Top Cinematic Header + Global Search Bar */}
      <div className="mb-6 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-xs font-hud uppercase tracking-[0.2em] text-orange-300">
            <Sparkles className="h-3.5 w-3.5 text-sky-400" />
            <span>3D Multiverse Transformation Arena</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-white">
            UNLEASH{" "}
            <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-sky-400 bg-clip-text text-transparent">
              COSMIC KI
            </span>{" "}
            IN 3D
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-400">
            Select any of the <span className="text-slate-200 font-semibold">{characters.length}+ fighters</span>{" "}
            &amp; forms, click <span className="text-orange-300 font-semibold">Power-Up</span> to ignite their glowing aura and fill the Power Bar to 100%, and press{" "}
            <span className="text-sky-300 font-semibold">Beam</span> to fire their signature attack from their hand.
          </p>
        </motion.div>

        {/* Global Search Bar */}
        <div className="relative w-full lg:w-[400px] z-30">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-400" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Goku, Ultra Instinct, Vegeta, Beast..."
              className="w-full rounded-2xl border border-white/15 bg-slate-950/90 py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 shadow-[0_0_30px_rgba(0,168,255,0.12)] focus:border-orange-400/60 focus:outline-none"
            />
          </div>

          {searchFocused && searchResults.length > 0 && (
            <div className="absolute left-0 right-0 top-[calc(100%+8px)] rounded-2xl glass-panel aura-border-gradient p-2 shadow-2xl max-h-80 overflow-y-auto">
              {searchResults.map(({ char, form }) => (
                <button
                  key={`${char.id}-${form.id}`}
                  type="button"
                  onMouseDown={() => {
                    onSelectForm(char, form);
                    setSearchQuery("");
                  }}
                  className="w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-left hover:bg-white/10 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={
                        char.image
                          ? `/api/image-proxy?url=${encodeURIComponent(char.image)}`
                          : ""
                      }
                      alt={char.name}
                      className="h-9 w-9 rounded-lg object-contain bg-slate-900 border border-white/10"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-white">
                        {char.name}{" "}
                        <span className="text-xs font-normal text-sky-300">({form.name})</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {char.race} • Ki: {form.ki}
                      </div>
                    </div>
                  </div>
                  <span className="rounded-lg bg-orange-500/20 px-2 py-1 text-[11px] font-bold text-orange-300 border border-orange-400/30">
                    Select
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* CENTER STAGE */}
      <div className="relative rounded-3xl glass-panel aura-border-gradient p-2 sm:p-3 shadow-[0_30px_100px_rgba(0,0,0,0.85)]">
        <div className="relative h-[470px] sm:h-[560px] w-full">
          <DBZStage
            characterName={activeCharacter.name}
            formName={activeForm.name}
            race={activeCharacter.race}
            imageUrl={activeForm.image || activeCharacter.image}
            powerActive={powerActive}
            beamActive={beamActive}
            beamKey={beamKey}
            variant="hero"
            onBeamComplete={onBeamComplete}
          />

          {/* Top-Left HUD: Active Character & Form */}
          <div className="pointer-events-none absolute left-4 top-4 right-4 flex flex-wrap items-start justify-between gap-3">
            <div className="pointer-events-auto rounded-2xl border border-white/15 bg-black/70 backdrop-blur-md px-4 py-3 max-w-md">
              <div className="flex items-center gap-2 text-[11px] font-hud uppercase tracking-[0.22em] text-sky-300">
                <Flame className="h-3.5 w-3.5 text-orange-400" />
                <span>{activeCharacter.race} • {activeCharacter.affiliation}</span>
              </div>
              <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
                <h2 className="font-display text-xl sm:text-2xl font-black text-white">
                  {activeCharacter.name}
                </h2>
                <span
                  className="rounded-lg px-2 py-0.5 text-xs font-bold uppercase tracking-wider border"
                  style={{
                    color: aura.primary,
                    borderColor: `${aura.primary}66`,
                    backgroundColor: `${aura.primary}1a`,
                  }}
                >
                  {activeForm.name}
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-300">
                <span>
                  Form Ki: <strong className="text-orange-300">{activeForm.ki}</strong>
                </span>
                <span>•</span>
                <span>
                  Move:{" "}
                  <strong style={{ color: move.beamColor }}>
                    {move.moveName}
                  </strong>
                </span>
              </div>
            </div>

            {/* Top-Right HUD: Power Bar (0 -> 100%) + Power-Up & Beam Buttons */}
            <div className="pointer-events-auto flex flex-col items-end gap-2.5">
              {/* Power Bar 0 - 100% */}
              <div
                className={`w-60 sm:w-64 rounded-2xl border px-4 py-2.5 backdrop-blur-md transition-all ${
                  powerActive || beamActive
                    ? "border-orange-400/60 bg-orange-950/75 shadow-[0_0_28px_rgba(255,107,0,0.45)]"
                    : "border-white/15 bg-black/75"
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-hud uppercase tracking-wider">
                  <span className="text-slate-300">{statusHeading}</span>
                  <span className="font-display font-bold text-orange-300">
                    {Math.round(powerLevel)}%
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-white/10 border border-white/10">
                  <div
                    className="h-full rounded-full transition-all duration-75"
                    style={{
                      width: `${Math.min(100, Math.max(0, powerLevel))}%`,
                      background: `linear-gradient(90deg, ${aura.primary}, #facc15, ${aura.secondary})`,
                      boxShadow: powerLevel > 0 ? `0 0 12px ${aura.primary}` : "none",
                    }}
                  />
                </div>
              </div>

              {/* Action Buttons: Power-Up + Beam + Favourite */}
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => onToggleFavourite(activeCharacter.id)}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold backdrop-blur-md transition cursor-pointer ${
                    isFavourite
                      ? "border-rose-400/60 bg-rose-500/25 text-rose-200"
                      : "border-white/15 bg-black/65 text-slate-200 hover:border-rose-400/40"
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${isFavourite ? "fill-rose-400 text-rose-400" : ""}`} />
                  <span className="hidden sm:inline">{isFavourite ? "Favourited" : "Favourite"}</span>
                </button>

                <button
                  type="button"
                  onClick={onTriggerPowerUp}
                  className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition cursor-pointer border ${
                    powerActive
                      ? "bg-gradient-to-r from-amber-500 to-orange-600 border-amber-300 shadow-[0_0_24px_rgba(255,107,0,0.65)]"
                      : "bg-gradient-to-r from-orange-500 to-amber-500 border-orange-300/60 shadow-[0_0_20px_rgba(255,107,0,0.35)] hover:brightness-110"
                  }`}
                >
                  <Power className="h-3.5 w-3.5" />
                  <span>{powerActive ? "Power ON" : "Power-Up"}</span>
                </button>

                <button
                  type="button"
                  onClick={onTriggerBeam}
                  className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 border border-sky-300/60 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-[0_0_22px_rgba(0,168,255,0.5)] hover:brightness-115 transition cursor-pointer"
                >
                  <Zap className="h-3.5 w-3.5 fill-white" />
                  <span>Beam</span>
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Quick Form Switcher */}
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-col gap-2">
            <div className="pointer-events-auto flex items-center gap-2 overflow-x-auto rounded-2xl border border-white/10 bg-black/75 p-2 backdrop-blur-md">
              <span className="shrink-0 px-2 font-hud text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <Zap className="h-3.5 w-3.5 text-orange-400" />
                Forms:
              </span>
              {activeCharacter.forms.map((form) => {
                const selected = form.id === activeForm.id;
                return (
                  <button
                    key={form.id}
                    type="button"
                    onClick={() => onSelectForm(activeCharacter, form)}
                    className={`shrink-0 flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer border ${
                      selected
                        ? "text-white border-white/40 shadow-lg"
                        : "text-slate-300 border-white/10 bg-white/5 hover:bg-white/10"
                    }`}
                    style={
                      selected
                        ? {
                            background: `linear-gradient(135deg, ${form.auraPrimary}55, ${form.auraSecondary}55)`,
                            borderColor: form.auraPrimary,
                          }
                        : undefined
                    }
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: form.auraPrimary }}
                    />
                    <span>{form.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Telemetry Strip */}
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl glass-panel px-4 py-3">
          <div className="text-[11px] font-hud uppercase tracking-wider text-slate-400">
            Base Ki
          </div>
          <div className="font-display text-sm sm:text-base font-bold text-orange-300 truncate">
            {activeCharacter.ki}
          </div>
        </div>
        <div className="rounded-2xl glass-panel px-4 py-3">
          <div className="text-[11px] font-hud uppercase tracking-wider text-slate-400">
            Peak Form Ki
          </div>
          <div className="font-display text-sm sm:text-base font-bold text-sky-300 truncate">
            {activeForm.ki}
          </div>
        </div>
        <div className="rounded-2xl glass-panel px-4 py-3">
          <div className="text-[11px] font-hud uppercase tracking-wider text-slate-400">
            Multiplier
          </div>
          <div className="font-display text-sm sm:text-base font-bold text-white truncate">
            {activeForm.multiplier}
          </div>
        </div>
        <div className="rounded-2xl glass-panel px-4 py-3 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-hud uppercase tracking-wider text-slate-400">
              Origin World
            </div>
            <div className="font-display text-sm sm:text-base font-bold text-emerald-300 truncate">
              {activeCharacter.originPlanet}
            </div>
          </div>
          <ShieldAlert className="h-5 w-5 text-sky-400/70 shrink-0" />
        </div>
      </div>
    </section>
  );
}
