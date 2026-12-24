export type PoseStyle =
  | "kamehameha"
  | "galick_gun"
  | "final_flash"
  | "masenko"
  | "special_beam_cannon"
  | "death_beam"
  | "full_power_up"
  | "burning_attack"
  | "destructo_disc"
  | "hakai_orb"
  | "tri_beam";

export interface SignatureMoveConfig {
  moveName: string;
  poseStyle: PoseStyle;
  poseLabel: string;
  chargePhaseText: string;
  firePhaseText: string;
  beamColor: string;
  beamSecondary: string;
  beamCore: string;
  beamRadius: number;
  spiralStyle: "standard" | "tight_drill" | "laser" | "disc" | "massive_sphere";
}

export function resolveSignatureMove(
  characterName: string,
  formName = "",
  race = ""
): SignatureMoveConfig {
  const c = characterName.toLowerCase();
  const f = formName.toLowerCase();
  const r = race.toLowerCase();

  // 1. GOKU — Kamehameha (Hands back -> forward, Blue Beam)
  if (c === "goku" || c.includes("son goku")) {
    const isUI = f.includes("ultra instinct");
    return {
      moveName: isUI ? "Supreme Kamehameha" : f.includes("ssj") || f.includes("super saiyan") ? "Super Kamehameha" : "Kamehameha",
      poseStyle: "kamehameha",
      poseLabel: "Both Hands Back → Thrust Forward",
      chargePhaseText: "DRAWING HANDS BACK — CHARGING KAMEHAMEHA",
      firePhaseText: "FIRING BLUE KAMEHAMEHA WAVE!",
      beamColor: "#00a8ff",
      beamSecondary: isUI ? "#e2e8f0" : "#38bdf8",
      beamCore: "#ffffff",
      beamRadius: 0.34,
      spiralStyle: "standard",
    };
  }

  // 2. VEGETA — Galick Gun (Purple) / Final Flash (Yellow)
  if (c.includes("vegeta") && !c.includes("vegito") && !c.includes("gogeta")) {
    const useFinalFlash =
      f.includes("super saiyan") ||
      f.includes("ssj") ||
      f.includes("blue") ||
      f.includes("evolution") ||
      f.includes("ultra ego");

    if (useFinalFlash) {
      return {
        moveName: f.includes("ultra ego") ? "Hakai Final Flash" : "Final Flash",
        poseStyle: "final_flash",
        poseLabel: "Hands Wide to Sides → Forward Slam",
        chargePhaseText: "SPREADING HANDS WIDE — CHARGING FINAL FLASH",
        firePhaseText: "FIRING GOLDEN YELLOW FINAL FLASH!",
        beamColor: "#facc15",
        beamSecondary: f.includes("ultra ego") ? "#a855f7" : "#f59e0b",
        beamCore: "#fef9c3",
        beamRadius: 0.38,
        spiralStyle: "standard",
      };
    }

    return {
      moveName: "Galick Gun",
      poseStyle: "galick_gun",
      poseLabel: "Hands Pulled to Side → Forward Blast",
      chargePhaseText: "PULLING HANDS TO SIDE — CHARGING GALICK GUN",
      firePhaseText: "FIRING PURPLE GALICK GUN BEAM!",
      beamColor: "#a855f7",
      beamSecondary: "#e879f9",
      beamCore: "#fdf4ff",
      beamRadius: 0.32,
      spiralStyle: "standard",
    };
  }

  // 3. GOHAN — Masenko (Hands up above head -> forward, Yellow Beam)
  if (c.includes("gohan")) {
    const isBeast = f.includes("beast");
    return {
      moveName: isBeast ? "Beast Masenko" : "Masenko",
      poseStyle: "masenko",
      poseLabel: "Hands Raised Overhead → Snap Forward",
      chargePhaseText: "RAISING HANDS OVERHEAD — CHARGING MASENKO",
      firePhaseText: "FIRING YELLOW MASENKO BEAM!",
      beamColor: "#facc15",
      beamSecondary: isBeast ? "#ef4444" : "#fb923c",
      beamCore: "#fef9c3",
      beamRadius: 0.32,
      spiralStyle: "standard",
    };
  }

  // 4. PICCOLO — Special Beam Cannon (2 fingers on forehead -> forward Yellow Spiral Beam)
  if (c.includes("piccolo")) {
    return {
      moveName: f.includes("orange") ? "Orange Special Beam Cannon" : "Special Beam Cannon",
      poseStyle: "special_beam_cannon",
      poseLabel: "Two Fingers at Forehead → Piercing Spiral",
      chargePhaseText: "TWO FINGERS TO FOREHEAD — SPIRALING KI",
      firePhaseText: "FIRING YELLOW SPECIAL BEAM CANNON!",
      beamColor: "#fde047",
      beamSecondary: f.includes("orange") ? "#ff6b00" : "#eab308",
      beamCore: "#ffffff",
      beamRadius: 0.14,
      spiralStyle: "tight_drill",
    };
  }

  // 5. FRIEZA / FREEZER / COOLER / FROST — Death Beam (1 finger -> thin Red Beam)
  if (
    c.includes("freezer") ||
    c.includes("frieza") ||
    c.includes("cooler") ||
    c.includes("frost") ||
    c.includes("king cold")
  ) {
    return {
      moveName: f.includes("black")
        ? "Black Death Beam"
        : f.includes("golden")
          ? "Golden Death Beam"
          : "Death Beam",
      poseStyle: "death_beam",
      poseLabel: "Single Fingertip Aim → Precision Laser",
      chargePhaseText: "FOCUSING ONE FINGERTIP — CHARGING DEATH BEAM",
      firePhaseText: "FIRING RED DEATH BEAM LASER!",
      beamColor: "#ef4444",
      beamSecondary: f.includes("black") ? "#a855f7" : "#f87171",
      beamCore: "#ffe4e6",
      beamRadius: 0.075,
      spiralStyle: "laser",
    };
  }

  // 6. BROLY / KALE — Full Power Blast (Both hands overhead -> massive Green Energy Blast)
  if (c.includes("broly") || c.includes("kale")) {
    return {
      moveName: "Full Power Blast",
      poseStyle: "full_power_up",
      poseLabel: "Both Hands High Overhead → Green Surge",
      chargePhaseText: "BOTH HANDS RAISED HIGH — GATHERING GREEN KI",
      firePhaseText: "UNLEASHING GREEN FULL POWER BLAST!",
      beamColor: "#22c55e",
      beamSecondary: "#84cc16",
      beamCore: "#ecfccb",
      beamRadius: 0.48,
      spiralStyle: "massive_sphere",
    };
  }

  // 7. TRUNKS — Burning Attack (Rapid hand seals -> forward Orange-Gold Beam)
  if (c.includes("trunks")) {
    return {
      moveName: f.includes("rage") ? "Final Hope Burning Attack" : "Burning Attack",
      poseStyle: "burning_attack",
      poseLabel: "Rapid Hand Seals → Blazing Flare",
      chargePhaseText: "RAPID HAND GESTURES — CHARGING BURNING ATTACK",
      firePhaseText: "FIRING BURNING ATTACK ENERGY BLAST!",
      beamColor: "#fb923c",
      beamSecondary: "#facc15",
      beamCore: "#fff7ed",
      beamRadius: 0.34,
      spiralStyle: "standard",
    };
  }

  // 8. ICONIC ROSTER SIGNATURE MOVES FOR ALL REMAINING CHARACTERS
  if (c.includes("krillin") || c.includes("krilin")) {
    return {
      moveName: "Destructo Disc (Kienzan)",
      poseStyle: "destructo_disc",
      poseLabel: "Spinning Overhead Disc → Razor Throw",
      chargePhaseText: "SPINNING RAZOR KI DISC OVERHEAD",
      firePhaseText: "LAUNCHING DESTRUCTO DISC!",
      beamColor: "#facc15",
      beamSecondary: "#fb923c",
      beamCore: "#fef9c3",
      beamRadius: 0.22,
      spiralStyle: "disc",
    };
  }

  if (c.includes("tenshinhan") || c.includes("tien")) {
    return {
      moveName: "Neo Tri-Beam (Shin Kikoho)",
      poseStyle: "tri_beam",
      poseLabel: "Triangular Hand Frame → Impact Blast",
      chargePhaseText: "FORMING TRI-BEAM HAND SEAL",
      firePhaseText: "FIRING NEO TRI-BEAM!",
      beamColor: "#f59e0b",
      beamSecondary: "#fde047",
      beamCore: "#ffffff",
      beamRadius: 0.42,
      spiralStyle: "standard",
    };
  }

  if (c.includes("yamcha")) {
    return {
      moveName: "Spirit Ball (Sokidan)",
      poseStyle: "full_power_up",
      poseLabel: "Finger-Guided Ki Sphere → Impact",
      chargePhaseText: "CONJURING GUIDED SPIRIT BALL",
      firePhaseText: "LAUNCHING SPIRIT BALL!",
      beamColor: "#fb923c",
      beamSecondary: "#facc15",
      beamCore: "#fff7ed",
      beamRadius: 0.28,
      spiralStyle: "massive_sphere",
    };
  }

  if (c.includes("cell") || c.includes("celula")) {
    return {
      moveName: "Solar Kamehameha",
      poseStyle: "kamehameha",
      poseLabel: "Hands Drawn Back → Emerald-Cyan Wave",
      chargePhaseText: "CHARGING SOLAR KAMEHAMEHA",
      firePhaseText: "FIRING EMERALD SOLAR KAMEHAMEHA!",
      beamColor: "#10b981",
      beamSecondary: "#38bdf8",
      beamCore: "#ecfdf5",
      beamRadius: 0.36,
      spiralStyle: "standard",
    };
  }

  if (c.includes("buu")) {
    return {
      moveName: "Planet Burst",
      poseStyle: "full_power_up",
      poseLabel: "Hands Overhead → Pink Majin Blast",
      chargePhaseText: "CONDENSING PINK PLANET BURST",
      firePhaseText: "FIRING MAJIN PLANET BURST!",
      beamColor: "#ec4899",
      beamSecondary: "#f472b6",
      beamCore: "#fdf2f8",
      beamRadius: 0.44,
      spiralStyle: "massive_sphere",
    };
  }

  if (c.includes("beerus") || c.includes("champa") || c.includes("toppo") || c.includes("belmod") || c.includes("vermoud")) {
    return {
      moveName: "Sphere of Destruction (Hakai)",
      poseStyle: "hakai_orb",
      poseLabel: "Extended Palm → Destroyer Erasure",
      chargePhaseText: "FORMING PURPLE HAKAI DESTRUCTION SPHERE",
      firePhaseText: "UNLEASHING HAKAI DESTRUCTION WAVE!",
      beamColor: "#9333ea",
      beamSecondary: "#c084fc",
      beamCore: "#faf5ff",
      beamRadius: 0.4,
      spiralStyle: "massive_sphere",
    };
  }

  if (c.includes("whis") || c.includes("vados") || c.includes("grand priest") || c.includes("marcarita")) {
    return {
      moveName: "Celestial Angelic Strike",
      poseStyle: "hakai_orb",
      poseLabel: "Graceful Palm Sweep → Silver-Cyan Surge",
      chargePhaseText: "CHANNELING DIVINE ANGELIC KI",
      firePhaseText: "RELEASING CELESTIAL ANGELIC BEAM!",
      beamColor: "#38bdf8",
      beamSecondary: "#e2e8f0",
      beamCore: "#ffffff",
      beamRadius: 0.28,
      spiralStyle: "standard",
    };
  }

  if (c.includes("jiren")) {
    return {
      moveName: "Power Impact",
      poseStyle: "final_flash",
      poseLabel: "Stoic Fist Surge → Crimson Shockwave",
      chargePhaseText: "CONCENTRATING OVERHEAT MAGNETRON",
      firePhaseText: "FIRING CRIMSON POWER IMPACT!",
      beamColor: "#ef4444",
      beamSecondary: "#ff6b00",
      beamCore: "#fff1f2",
      beamRadius: 0.44,
      spiralStyle: "massive_sphere",
    };
  }

  if (c.includes("hit") || c.includes("dyspo") || c.includes("dispo")) {
    return {
      moveName: c.includes("hit") ? "Time-Skip Flash Fist" : "Light Bullet Blitz",
      poseStyle: "death_beam",
      poseLabel: "Instant Stance → High-Velocity Strike",
      chargePhaseText: "LOCKING TIME-SKIP TRAJECTORY",
      firePhaseText: "RELEASING SONIC VIOLET FLASH BEAM!",
      beamColor: "#8b5cf6",
      beamSecondary: "#06b6d4",
      beamCore: "#f5f3ff",
      beamRadius: 0.16,
      spiralStyle: "laser",
    };
  }

  if (c.includes("goku black") || c.includes("zamasu")) {
    return {
      moveName: c.includes("black") ? "Black Kamehameha Rosé" : "Holy Wrath",
      poseStyle: "kamehameha",
      poseLabel: "Hands Back → Crimson Rosé Wave",
      chargePhaseText: "CHARGING DIVINE ROSÉ ENERGY",
      firePhaseText: "FIRING CRIMSON ROSÉ BEAM!",
      beamColor: "#f43f5e",
      beamSecondary: "#c084fc",
      beamCore: "#ffe4e6",
      beamRadius: 0.34,
      spiralStyle: "standard",
    };
  }

  if (c.includes("gogeta") || c.includes("vegito") || c.includes("gotenks")) {
    return {
      moveName: c.includes("vegito")
        ? "Final Kamehameha"
        : c.includes("gogeta")
          ? "Big Bang Kamehameha"
          : "Victory Cannon",
      poseStyle: "kamehameha",
      poseLabel: "Wide Fusion Charge → Dual-Hue Beam",
      chargePhaseText: "FUSING SUPREME KI INTO PALMS",
      firePhaseText: "FIRING ULTIMATE FUSION BEAM!",
      beamColor: "#0ea5e9",
      beamSecondary: "#facc15",
      beamCore: "#ffffff",
      beamRadius: 0.42,
      spiralStyle: "standard",
    };
  }

  if (c.includes("roshi")) {
    return {
      moveName: "MAX Power Kamehameha",
      poseStyle: "kamehameha",
      poseLabel: "Classic Turtle Stance → Cyan Wave",
      chargePhaseText: "CHARGING ORIGINAL KAMEHAMEHA",
      firePhaseText: "FIRING TURTLE HERMIT KAMEHAMEHA!",
      beamColor: "#38bdf8",
      beamSecondary: "#e0f2fe",
      beamCore: "#ffffff",
      beamRadius: 0.32,
      spiralStyle: "standard",
    };
  }

  if (c.includes("bardock")) {
    return {
      moveName: "Riot Javelin",
      poseStyle: "galick_gun",
      poseLabel: "Clenched Fist Back → Blazing Throw",
      chargePhaseText: "CHARGING RIOT JAVELIN IN FIST",
      firePhaseText: "HURLING CYAN-AMBER RIOT JAVELIN!",
      beamColor: "#38bdf8",
      beamSecondary: "#f59e0b",
      beamCore: "#ffffff",
      beamRadius: 0.26,
      spiralStyle: "standard",
    };
  }

  if (c.includes("janemba")) {
    return {
      moveName: "Dimension Slash Wave",
      poseStyle: "burning_attack",
      poseLabel: "Reality Rift Gesture → Scarlet Wave",
      chargePhaseText: "TEARING DIMENSIONAL RIFT",
      firePhaseText: "FIRING DIMENSION SLASH BEAM!",
      beamColor: "#e11d48",
      beamSecondary: "#a855f7",
      beamCore: "#ffe4e6",
      beamRadius: 0.3,
      spiralStyle: "tight_drill",
    };
  }

  if (c.includes("android") || c.includes("gamma")) {
    return {
      moveName: c.includes("17")
        ? "Super Electric Strike"
        : c.includes("16")
          ? "Hell's Flash"
          : "Photon Energy Cannon",
      poseStyle: "final_flash",
      poseLabel: "Twin Arm Discharge → Cyan-Gold Beam",
      chargePhaseText: "OVERCHARGING INFINITE ENERGY REACTOR",
      firePhaseText: "FIRING ANDROID PHOTON BLAST!",
      beamColor: "#06b6d4",
      beamSecondary: "#a3e635",
      beamCore: "#ecfeff",
      beamRadius: 0.3,
      spiralStyle: "standard",
    };
  }

  if (r.includes("namek")) {
    return {
      moveName: "Explosive Demon Wave",
      poseStyle: "galick_gun",
      poseLabel: "Side Palm Charge → Emerald Beam",
      chargePhaseText: "GATHERING NAMEKIAN DEMON WAVE",
      firePhaseText: "FIRING EMERALD DEMON WAVE!",
      beamColor: "#10b981",
      beamSecondary: "#facc15",
      beamCore: "#ecfdf5",
      beamRadius: 0.28,
      spiralStyle: "tight_drill",
    };
  }

  if (r.includes("saiyan")) {
    return {
      moveName: "Saiyan Energy Cannon",
      poseStyle: "kamehameha",
      poseLabel: "Both Hands Back → Golden-Orange Beam",
      chargePhaseText: "POWERING UP SAIYAN ENERGY CANNON",
      firePhaseText: "FIRING GOLDEN-ORANGE SAIYAN BEAM!",
      beamColor: "#fbbf24",
      beamSecondary: "#ff6b00",
      beamCore: "#fef9c3",
      beamRadius: 0.3,
      spiralStyle: "standard",
    };
  }

  if (r.includes("kai") || r.includes("god")) {
    return {
      moveName: "Sacred Judgment Wave",
      poseStyle: "hakai_orb",
      poseLabel: "Raised Palm → Celestial Violet Beam",
      chargePhaseText: "SUMMONING DIVINE JUDGMENT WAVE",
      firePhaseText: "RELEASING SACRED JUDGMENT BEAM!",
      beamColor: "#8b5cf6",
      beamSecondary: "#38bdf8",
      beamCore: "#f5f3ff",
      beamRadius: 0.28,
      spiralStyle: "standard",
    };
  }

  return {
    moveName: "Signature Ki Blast",
    poseStyle: "galick_gun",
    poseLabel: "Side Charge → Forward Energy Wave",
    chargePhaseText: "CHARGING SIGNATURE KI WAVE",
    firePhaseText: "FIRING SIGNATURE ENERGY BLAST!",
    beamColor: "#ff6b00",
    beamSecondary: "#00a8ff",
    beamCore: "#ffffff",
    beamRadius: 0.28,
    spiralStyle: "standard",
  };
}
