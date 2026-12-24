import { AuraStyle } from "@/types/dragonball";

export interface AuraConfig {
  primary: string;
  secondary: string;
  core: string;
  style: AuraStyle;
  hairColor: string;
  hairHeight: number;
  intensity: number;
  lightning: boolean;
  haloOrRing: boolean;
  blastName: string;
}

export function resolveAuraConfig(
  characterName: string,
  formName: string,
  race = "Saiyan"
): AuraConfig {
  const f = formName.toLowerCase();
  const c = characterName.toLowerCase();
  const r = race.toLowerCase();

  if (f.includes("mastered ultra instinct") || f.includes("perfected ultra instinct") || (f.includes("ultra instinct") && !f.includes("sign") && !f.includes("omen"))) {
    return {
      primary: "#e2e8f0",
      secondary: "#38bdf8",
      core: "#ffffff",
      style: "ultra_instinct",
      hairColor: "#e2e8f0",
      hairHeight: 1.15,
      intensity: 1.6,
      lightning: false,
      haloOrRing: true,
      blastName: "Supreme Kamehameha",
    };
  }

  if (f.includes("ultra instinct")) {
    return {
      primary: "#38bdf8",
      secondary: "#a5b4fc",
      core: "#f8fafc",
      style: "ultra_instinct",
      hairColor: "#1e293b",
      hairHeight: 1.12,
      intensity: 1.45,
      lightning: false,
      haloOrRing: true,
      blastName: "Autonomous Heat Wave",
    };
  }

  if (f.includes("ultra ego")) {
    return {
      primary: "#a855f7",
      secondary: "#f97316",
      core: "#f5d0fe",
      style: "ultra_ego",
      hairColor: "#7e22ce",
      hairHeight: 1.25,
      intensity: 1.55,
      lightning: true,
      haloOrRing: false,
      blastName: "Hakai Final Flash",
    };
  }

  if (f.includes("beast")) {
    return {
      primary: "#d8b4fe",
      secondary: "#ef4444",
      core: "#ffffff",
      style: "beast",
      hairColor: "#e5e7eb",
      hairHeight: 1.6,
      intensity: 1.6,
      lightning: true,
      haloOrRing: false,
      blastName: "Special Beam Cannon: Beast",
    };
  }

  if (f.includes("black") && (c.includes("frieza") || c.includes("freezer"))) {
    return {
      primary: "#334155",
      secondary: "#a855f7",
      core: "#e2e8f0",
      style: "black",
      hairColor: "#0f172a",
      hairHeight: 0.9,
      intensity: 1.6,
      lightning: true,
      haloOrRing: false,
      blastName: "Black Death Nova",
    };
  }

  if (f.includes("golden") || f.includes("gold")) {
    return {
      primary: "#facc15",
      secondary: "#f97316",
      core: "#fef08a",
      style: "golden",
      hairColor: "#eab308",
      hairHeight: 0.9,
      intensity: 1.4,
      lightning: true,
      haloOrRing: false,
      blastName: "Emperor's Golden Death Beam",
    };
  }

  if (f.includes("orange") || c.includes("piccolo") && f.includes("orange")) {
    return {
      primary: "#ff6b00",
      secondary: "#facc15",
      core: "#fed7aa",
      style: "orange",
      hairColor: "#f97316",
      hairHeight: 1.0,
      intensity: 1.5,
      lightning: true,
      haloOrRing: true,
      blastName: "Orange Light Grenade",
    };
  }

  if (f.includes("rosé") || f.includes("rose")) {
    return {
      primary: "#f43f5e",
      secondary: "#c084fc",
      core: "#ffe4e6",
      style: "rose",
      hairColor: "#fb7185",
      hairHeight: 1.25,
      intensity: 1.45,
      lightning: true,
      haloOrRing: true,
      blastName: "Divine Lasso",
    };
  }

  if (f.includes("kaioken") && f.includes("blue")) {
    return {
      primary: "#00b4ff",
      secondary: "#ff2a2a",
      core: "#ffffff",
      style: "blue",
      hairColor: "#00d4ff",
      hairHeight: 1.25,
      intensity: 1.6,
      lightning: true,
      haloOrRing: false,
      blastName: "x20 Kaioken Blue Kamehameha",
    };
  }

  if (f.includes("blue") || f.includes("ssb") || f.includes("evolution") || f.includes("royal")) {
    return {
      primary: "#00a8ff",
      secondary: "#38bdf8",
      core: "#e0f2fe",
      style: "blue",
      hairColor: "#0ea5e9",
      hairHeight: 1.25,
      intensity: 1.4,
      lightning: f.includes("evolution") || f.includes("2"),
      haloOrRing: false,
      blastName: c.includes("vegeta") ? "Gamma Burst Flash" : "God Kamehameha",
    };
  }

  if (f.includes("god") || f.includes("ssg")) {
    return {
      primary: "#ff3b1d",
      secondary: "#ff9900",
      core: "#fff1e6",
      style: "god",
      hairColor: "#dc2626",
      hairHeight: 1.08,
      intensity: 1.35,
      lightning: false,
      haloOrRing: false,
      blastName: "Dragon Smash",
    };
  }

  if (f.includes("legendary") || f.includes("full power") && (c.includes("broly") || c.includes("kale"))) {
    return {
      primary: "#22c55e",
      secondary: "#84cc16",
      core: "#ecfccb",
      style: "legendary",
      hairColor: "#4ade80",
      hairHeight: 1.45,
      intensity: 1.55,
      lightning: true,
      haloOrRing: false,
      blastName: "Gigantic Meteor",
    };
  }

  if (f.includes("4") || f.includes("ssj4") || f.includes("super saiyan 4")) {
    return {
      primary: "#ef4444",
      secondary: "#ff8c00",
      core: "#fde68a",
      style: "ssj4",
      hairColor: "#111827",
      hairHeight: 1.35,
      intensity: 1.45,
      lightning: true,
      haloOrRing: false,
      blastName: "10x Kamehameha",
    };
  }

  if (f.includes("3") || f.includes("ssj3") || f.includes("super saiyan 3")) {
    return {
      primary: "#fbbf24",
      secondary: "#f97316",
      core: "#fef9c3",
      style: "ssj3",
      hairColor: "#facc15",
      hairHeight: 1.55,
      intensity: 1.4,
      lightning: true,
      haloOrRing: false,
      blastName: "Dragon Fist",
    };
  }

  if (f.includes("2") || f.includes("ssj2") || f.includes("super saiyan 2")) {
    return {
      primary: "#facc15",
      secondary: "#38bdf8",
      core: "#fef9c3",
      style: "ssj2",
      hairColor: "#facc15",
      hairHeight: 1.3,
      intensity: 1.35,
      lightning: true,
      haloOrRing: false,
      blastName: "Super Kamehameha",
    };
  }

  if (f.includes("super saiyan") || f.includes("ssj") || f.includes("rage") || f.includes("awakened")) {
    return {
      primary: "#fbbf24",
      secondary: "#ff7b00",
      core: "#fef3c7",
      style: "saiyan",
      hairColor: "#fde047",
      hairHeight: 1.25,
      intensity: 1.25,
      lightning: false,
      haloOrRing: false,
      blastName: c.includes("vegeta") ? "Final Flash" : "Super Kamehameha",
    };
  }

  if (f.includes("kaioken")) {
    return {
      primary: "#ef4444",
      secondary: "#ff6b00",
      core: "#fee2e2",
      style: "kaioken",
      hairColor: "#0f172a",
      hairHeight: 1.15,
      intensity: 1.35,
      lightning: false,
      haloOrRing: false,
      blastName: "Kaioken Kamehameha",
    };
  }

  if (r.includes("god") || c.includes("beerus") || c.includes("champa") || c.includes("toppo") || f.includes("destroyer")) {
    return {
      primary: "#9333ea",
      secondary: "#00a8ff",
      core: "#f3e8ff",
      style: "destruction",
      hairColor: "#6b21a8",
      hairHeight: 0.9,
      intensity: 1.45,
      lightning: true,
      haloOrRing: true,
      blastName: "Sphere of Destruction",
    };
  }

  if (r.includes("angel") || c.includes("whis") || c.includes("vados") || c.includes("grand priest")) {
    return {
      primary: "#38bdf8",
      secondary: "#e2e8f0",
      core: "#ffffff",
      style: "ultra_instinct",
      hairColor: "#e2e8f0",
      hairHeight: 1.2,
      intensity: 1.4,
      lightning: false,
      haloOrRing: true,
      blastName: "Temporal Strike",
    };
  }

  if (r.includes("majin") || c.includes("buu")) {
    return {
      primary: "#ec4899",
      secondary: "#ff6b00",
      core: "#fce7f3",
      style: "majin",
      hairColor: "#f472b6",
      hairHeight: 0.85,
      intensity: 1.3,
      lightning: true,
      haloOrRing: false,
      blastName: "Planet Burst",
    };
  }

  if (r.includes("namek") || c.includes("piccolo")) {
    return {
      primary: "#10b981",
      secondary: "#ff8c00",
      core: "#d1fae5",
      style: "namekian",
      hairColor: "#22c55e",
      hairHeight: 0.85,
      intensity: 1.2,
      lightning: false,
      haloOrRing: false,
      blastName: "Special Beam Cannon",
    };
  }

  if (r.includes("android") || c.includes("cell")) {
    return {
      primary: "#00a8ff",
      secondary: "#facc15",
      core: "#e0f2fe",
      style: "android",
      hairColor: "#38bdf8",
      hairHeight: 1.0,
      intensity: 1.25,
      lightning: true,
      haloOrRing: false,
      blastName: c.includes("cell") ? "Solar Kamehameha" : "Super Electric Strike",
    };
  }

  // Default signature DBZ Orange + Blue Aura
  return {
    primary: "#ff6b00",
    secondary: "#00a8ff",
    core: "#fff7ed",
    style: "base",
    hairColor: "#0f172a",
    hairHeight: 1.1,
    intensity: 1.15,
    lightning: false,
    haloOrRing: false,
    blastName: c.includes("vegeta")
      ? "Galick Gun"
      : c.includes("frieza")
        ? "Death Beam"
        : c.includes("gohan")
          ? "Masenko"
          : c.includes("trunks")
            ? "Burning Attack"
            : "Kamehameha",
  };
}
