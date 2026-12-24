"use client";

import React, { useCallback, useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import HeroSpotlight from "@/components/HeroSpotlight";
import AskCharacterBoard from "@/components/AskCharacterBoard";
import CharacterProfile from "@/components/CharacterProfile";
import TopStrongestAndRoster from "@/components/TopStrongestAndRoster";
import NewsSection from "@/components/NewsSection";
import { CharacterForm, DBCharacter } from "@/types/dragonball";

interface DBZUniverseAppProps {
  initialCharacters: DBCharacter[];
  initialSourceMode: string;
}

export default function DBZUniverseApp({
  initialCharacters,
  initialSourceMode,
}: DBZUniverseAppProps) {
  const [characters, setCharacters] = useState<DBCharacter[]>(initialCharacters);
  const [sourceMode, setSourceMode] = useState<string>(initialSourceMode);
  const [isSyncing, setIsSyncing] = useState(false);

  const defaultChar =
    initialCharacters.find((c) => c.name.toLowerCase() === "goku") ||
    initialCharacters[0];
  const defaultForm =
    defaultChar?.forms.find((f) => f.name.toLowerCase().includes("ultra instinct")) ||
    defaultChar?.forms[0];

  const [activeCharacter, setActiveCharacter] = useState<DBCharacter>(defaultChar);
  const [activeForm, setActiveForm] = useState<CharacterForm>(defaultForm);

  // Power-Up Aura + 0->100% Power Bar + Signature Beam controls
  const [powerActive, setPowerActive] = useState(false);
  const [powerLevel, setPowerLevel] = useState(0);
  const [beamActive, setBeamActive] = useState(false);
  const [beamKey, setBeamKey] = useState(1);

  // Favourites persisted in localStorage
  const [favourites, setFavourites] = useState<number[]>([]);
  const [rosterTab, setRosterTab] = useState<string>("All");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("dbz-universe-favourites");
      if (saved) setFavourites(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
  }, []);

  // Smoothly fill Power Bar from 0 -> 100 when Power-Up is active
  useEffect(() => {
    if (!powerActive) {
      setPowerLevel(0);
      return;
    }
    const timer = setInterval(() => {
      setPowerLevel((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        return Math.min(100, prev + 4);
      });
    }, 35);
    return () => clearInterval(timer);
  }, [powerActive]);

  const toggleFavourite = useCallback((charId: number) => {
    setFavourites((prev) => {
      const next = prev.includes(charId)
        ? prev.filter((id) => id !== charId)
        : [...prev, charId];
      try {
        localStorage.setItem("dbz-universe-favourites", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  // Selecting any character or form shows it centered & ready; powers up cleanly if clicked
  const handleSelectForm = useCallback((char: DBCharacter, form: CharacterForm) => {
    setActiveCharacter(char);
    setActiveForm(form);
    setBeamActive(false);
    setPowerLevel(0);
    setPowerActive(true);
  }, []);

  // Pressing Power-Up turns Aura ON and fills Power Bar 0 -> 100% (press again to toggle off)
  const handleTriggerPowerUp = useCallback(() => {
    setPowerActive((prev) => {
      if (prev) {
        setBeamActive(false);
        setPowerLevel(0);
        return false;
      }
      setPowerLevel(0);
      return true;
    });
  }, []);

  // Pressing Beam fires the character's signature Beam from their hand (and ensures Power Aura is ON)
  const handleTriggerBeam = useCallback(() => {
    setPowerActive(true);
    setBeamActive(true);
    setBeamKey((k) => k + 1);
  }, []);

  const handleBeamComplete = useCallback(() => {
    setBeamActive(false);
  }, []);

  const handleSyncRoster = useCallback(async () => {
    setIsSyncing(true);
    try {
      await fetch("/api/sync", { method: "POST" });
      const res = await fetch("/api/characters");
      const data = await res.json();
      if (Array.isArray(data.characters) && data.characters.length > 0) {
        setCharacters(data.characters);
        setSourceMode(data.sourceMode || "dragonball-api-live");
      }
    } catch {
      // ignore transient error
    } finally {
      setIsSyncing(false);
    }
  }, []);

  const handleShowFavourites = useCallback(() => {
    setRosterTab("Favourites");
    const el = document.getElementById("roster");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }, []);

  if (!activeCharacter || !activeForm) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-300">
        Loading Dragon Ball Universe...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        characters={characters}
        activeCharacter={activeCharacter}
        activeForm={activeForm}
        favouritesCount={favourites.length}
        isSyncing={isSyncing}
        sourceMode={sourceMode}
        onSelectForm={handleSelectForm}
        onSyncRoster={handleSyncRoster}
        onShowFavourites={handleShowFavourites}
      />

      <main className="flex-1">
        <HeroSpotlight
          characters={characters}
          activeCharacter={activeCharacter}
          activeForm={activeForm}
          powerActive={powerActive}
          powerLevel={powerLevel}
          beamActive={beamActive}
          beamKey={beamKey}
          isFavourite={favourites.includes(activeCharacter.id)}
          onSelectForm={handleSelectForm}
          onTriggerPowerUp={handleTriggerPowerUp}
          onTriggerBeam={handleTriggerBeam}
          onBeamComplete={handleBeamComplete}
          onToggleFavourite={toggleFavourite}
        />

        <AskCharacterBoard
          characters={characters}
          onSyncCenterStage={handleSelectForm}
        />

        <CharacterProfile character={activeCharacter} form={activeForm} />

        <TopStrongestAndRoster
          characters={characters}
          favourites={favourites}
          rosterTab={rosterTab}
          onChangeRosterTab={setRosterTab}
          onSelectForm={handleSelectForm}
          onToggleFavourite={toggleFavourite}
        />

        <NewsSection characters={characters} onSelectForm={handleSelectForm} />
      </main>

      <footer className="border-t border-white/10 bg-[#040711] py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>
            <span className="font-display font-bold text-orange-400">DBZ UNIVERSE</span> •{" "}
            {characters.length} Fighters Auto-Synced from{" "}
            <a
              href="https://dragonball-api.com"
              target="_blank"
              rel="noreferrer"
              className="text-sky-400 hover:underline"
            >
              dragonball-api.com
            </a>
          </div>
          <div>
            Built with Next.js, Three.js / React Three Fiber, Framer Motion, Supabase &amp; OpenRouter
          </div>
        </div>
      </footer>
    </div>
  );
}
