"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Award,
  Flame,
  Gauge,
  ShieldCheck,
  Sparkles,
  Swords,
} from "lucide-react";
import { formatScoreTier } from "@/lib/power-parser";
import { CharacterForm, DBCharacter } from "@/types/dragonball";

interface CharacterProfileProps {
  character: DBCharacter;
  form: CharacterForm;
}

export default function CharacterProfile({ character, form }: CharacterProfileProps) {
  const tier = formatScoreTier(Math.max(character.powerScore, form.powerScore));
  const combinedAbilities = Array.from(
    new Set([...form.abilities, ...character.abilities])
  ).slice(0, 6);
  const combinedAdvantages = Array.from(
    new Set([...form.advantages, ...character.advantages])
  ).slice(0, 5);
  const combinedDrawbacks = Array.from(
    new Set([...form.drawbacks, ...character.drawbacks])
  ).slice(0, 5);

  const statBars = [
    { label: "Strength", value: character.powerStats.strength, color: "#ff6b00" },
    { label: "Speed", value: character.powerStats.speed, color: "#00a8ff" },
    { label: "Ki Control", value: character.powerStats.kiControl, color: "#facc15" },
    { label: "Durability", value: character.powerStats.durability, color: "#22c55e" },
    { label: "Technique", value: character.powerStats.technique, color: "#a855f7" },
  ];

  return (
    <section id="profile" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-500/10 px-3 py-1 text-xs font-hud uppercase tracking-[0.2em] text-orange-300">
            <Gauge className="h-3.5 w-3.5 text-sky-400" />
            <span>Scouter Dossier</span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-black text-white">
            CHARACTER{" "}
            <span className="bg-gradient-to-r from-orange-400 to-sky-400 bg-clip-text text-transparent">
              PROFILE
            </span>
          </h2>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-hud uppercase tracking-widest text-sky-300">
          {tier}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Bio + Power Card */}
        <motion.div
          key={`${character.id}-${form.id}-power`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-5 rounded-3xl glass-panel aura-border-gradient p-6 flex flex-col justify-between gap-6"
        >
          <div className="flex items-start gap-4">
            <img
              src={
                (form.image || character.image)
                  ? `/api/image-proxy?url=${encodeURIComponent(form.image || character.image)}`
                  : ""
              }
              alt={character.name}
              className="h-24 w-24 rounded-2xl object-contain bg-slate-950/90 border border-white/15 p-1.5 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-xs font-hud uppercase tracking-wider text-orange-300">
                {character.race} • {character.gender}
              </div>
              <h3 className="font-display text-2xl font-black text-white truncate">
                {character.name}
              </h3>
              <div className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-sky-500/15 border border-sky-400/30 px-2.5 py-0.5 text-xs font-semibold text-sky-300">
                <Sparkles className="h-3 w-3" />
                <span>{form.name}</span>
              </div>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-slate-300">{character.description}</p>

          {/* Power Metrics */}
          <div className="space-y-3 rounded-2xl border border-white/10 bg-black/40 p-4">
            <div className="flex items-center justify-between text-xs font-hud uppercase tracking-wider text-slate-400">
              <span className="flex items-center gap-1.5 text-orange-300 font-bold">
                <Flame className="h-4 w-4" />
                Power Telemetry
              </span>
              <span>Multiplier: {form.multiplier}</span>
            </div>

            {statBars.map((bar) => (
              <div key={bar.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-medium">{bar.label}</span>
                  <span className="font-display font-bold text-white">{bar.value}/100</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${bar.value}%` }}
                    transition={{ duration: 0.6 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: bar.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right: Abilities, Advantages, Drawbacks */}
        <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Abilities */}
          <div className="md:col-span-2 rounded-3xl glass-panel p-6">
            <div className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-white">
              <Swords className="h-5 w-5 text-sky-400" />
              <span>Abilities &amp; Signature Techniques</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {combinedAbilities.map((ab) => (
                <span
                  key={ab}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/30 bg-sky-500/10 px-3.5 py-2 text-xs sm:text-sm font-semibold text-sky-100"
                >
                  <Award className="h-3.5 w-3.5 text-orange-400" />
                  {ab}
                </span>
              ))}
            </div>
          </div>

          {/* Advantages */}
          <div className="rounded-3xl glass-panel p-6 border border-emerald-500/20">
            <div className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-emerald-300">
              <ShieldCheck className="h-5 w-5" />
              <span>Advantages</span>
            </div>
            <ul className="space-y-2.5">
              {combinedAdvantages.map((adv) => (
                <li
                  key={adv}
                  className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed"
                >
                  <span className="mt-1.5 h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
                  <span>{adv}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Drawbacks */}
          <div className="rounded-3xl glass-panel p-6 border border-rose-500/20">
            <div className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-rose-300">
              <AlertTriangle className="h-5 w-5" />
              <span>Drawbacks</span>
            </div>
            <ul className="space-y-2.5">
              {combinedDrawbacks.map((dr) => (
                <li
                  key={dr}
                  className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed"
                >
                  <span className="mt-1.5 h-2 w-2 rounded-full bg-rose-400 shrink-0" />
                  <span>{dr}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
