import { PowerStats } from "@/types/dragonball";

interface ProfileDetails {
  abilities: string[];
  advantages: string[];
  drawbacks: string[];
  powerStats: PowerStats;
}

const CHARACTER_OVERRIDES: Record<string, Partial<ProfileDetails>> = {
  goku: {
    abilities: [
      "Kamehameha",
      "Instant Transmission",
      "Spirit Bomb (Genkidama)",
      "Dragon Fist",
      "Autonomous Ultra Instinct",
    ],
    advantages: [
      "Unmatched martial arts adaptability during battle",
      "Access to divine God Ki and Ultra Instinct evasion",
      "Relentless Zenkai growth and limitless stamina willpower",
    ],
    drawbacks: [
      "Tends to lower guard or spare dangerous enemies",
      "High-tier forms (UI / Kaioken) heavily strain mortal stamina",
      "Prefers fair 1v1 duels even when universe is at stake",
    ],
  },
  vegeta: {
    abilities: [
      "Galick Gun",
      "Final Flash",
      "Big Bang Attack",
      "Gamma Burst Flash",
      "Forced Spirit Fission & Hakai",
    ],
    advantages: [
      "Tactical genius with razor-sharp combat precision",
      "Ultra Ego converts battle damage into explosive power",
      "Unbreakable Saiyan royal pride and mental resistance",
    ],
    drawbacks: [
      "Pride occasionally compels him to let foes power up",
      "Ultra Ego requires absorbing damage, risking over-exhaustion",
      "Historically slower to master calm, selfless techniques",
    ],
  },
  gohan: {
    abilities: [
      "Masenko",
      "Father-Son Kamehameha",
      "Beast Special Beam Cannon",
      "Ultimate Potential Unlock",
    ],
    advantages: [
      "Highest dormant hybrid-Saiyan potential in Universe 7",
      "Explosive rage multipliers surpass divine training curves",
      "Combines scholarly strategy with devastating bursts",
    ],
    drawbacks: [
      "Neglecting training dulls reflexes and battle sense",
      "Beast form risks temporary tunnel-vision from pure fury",
    ],
  },
  piccolo: {
    abilities: [
      "Special Beam Cannon (Makankosappo)",
      "Hellzone Grenade",
      "Light Grenade",
      "Giant Namekian & Orange Awakening",
    ],
    advantages: [
      "Rapid limb regeneration and elastic reach",
      "Master tactician with acute hearing and battle IQ",
      "Orange Piccolo unlocks God-level physical durability",
    ],
    drawbacks: [
      "Regeneration drains significant Ki reserves",
      "Historically relied on charge time for piercing beams",
    ],
  },
  frieza: {
    abilities: [
      "Death Beam",
      "Death Ball / Supernova",
      "Telekinesis",
      "Black Frieza Blitz",
    ],
    advantages: [
      "Survives fatal injuries and the vacuum of space",
      "Prodigious growth rate (4 months to Golden, 10 years to Black)",
      "Ruthless efficiency with zero hesitation",
    ],
    drawbacks: [
      "Arrogance underestimates Saiyans at critical moments",
      "Initial Golden form suffered severe stamina leakage",
    ],
  },
  broly: {
    abilities: [
      "Gigantic Meteor",
      "Blaster Meteor",
      "Omega Blaster",
      "Wrathful Ikari Surge",
    ],
    advantages: [
      "Exponentially rising Ki that adapts mid-fight",
      "Overwhelming raw physical force and durability",
    ],
    drawbacks: [
      "Loses rational control when berserk power peaks",
      "Unrefined defense against coordinated fusion tactics",
    ],
  },
  beerus: {
    abilities: [
      "Hakai (Destruction Energy)",
      "Sphere of Destruction",
      "Nullification of Energy",
      "Incomplete Ultra Instinct",
    ],
    advantages: [
      "Hakai erases targets and souls unconditionally",
      "Millions of years of divine combat mastery",
    ],
    drawbacks: [
      "Bound to Supreme Kai's life link",
      "Chronic laziness and obsession with gourmet food",
    ],
  },
  whis: {
    abilities: [
      "Temporal Do-Over (3-Minute Rewind)",
      "Autonomous Ultra Instinct (Constant)",
      "Warp Travel & Matter Creation",
    ],
    advantages: [
      "Always-active Ultra Instinct with zero stamina drain",
      "Effortlessly outclasses Gods of Destruction",
    ],
    drawbacks: [
      "Angel Law strictly forbids intervening in mortal wars",
    ],
  },
  jiren: {
    abilities: [
      "Power Impact",
      "Invisible Eye Glare Shockwave",
      "Overheat Magnetron",
    ],
    advantages: [
      "Sheer mortal power transcending time-skip abilities",
      "Impenetrable Ki barrier and stoic focus",
    ],
    drawbacks: [
      "Rejects teamwork and trust until forced to adapt",
    ],
  },
};

export function buildCharacterProfile(
  name: string,
  race: string,
  powerScore: number
): ProfileDetails {
  const lower = name.toLowerCase();
  const r = race.toLowerCase();

  for (const [key, override] of Object.entries(CHARACTER_OVERRIDES)) {
    if (lower.includes(key)) {
      return {
        abilities: override.abilities || [],
        advantages: override.advantages || [],
        drawbacks: override.drawbacks || [],
        powerStats: computeStats(powerScore, r),
      };
    }
  }

  const abilities: string[] = [];
  const advantages: string[] = [];
  const drawbacks: string[] = [];

  if (r.includes("saiyan")) {
    abilities.push("Ki Blast Barrage", "Flight & Ki Sense", "Zenkai Battle Adaptation");
    advantages.push("Combat power surges after near-fatal recovery", "Access to Saiyan transformation multipliers");
    drawbacks.push("High energy consumption during prolonged transformations", "Tail vulnerability in early stages");
  } else if (r.includes("namek")) {
    abilities.push("Mystic Attack", "Regeneration", "Explosive Demon Wave");
    advantages.push("Rapid cellular regeneration", "Heightened sensory perception and fusion capability");
    drawbacks.push("Regenerating major limbs drains core stamina", "Sensitive to high-frequency whistling sounds");
  } else if (r.includes("frieza")) {
    abilities.push("Precision Death Beam", "Planet-Breaker Energy Sphere", "Psychokinesis");
    advantages.push("Extreme durability and vacuum survival", "Massive latent power leaps through focused training");
    drawbacks.push("Overconfidence against rapidly evolving opponents", "High-output forms tax stamina without mastery");
  } else if (r.includes("android")) {
    abilities.push("Infinite Energy Reactor", "Photon Barrier", "Rapid Ki Volley");
    advantages.push("Zero stamina fatigue in extended battles", "Undetectable Ki signature by traditional sense");
    drawbacks.push("Cannot sense opponent Ki naturally", "Fixed baseline output unless upgraded or absorbed");
  } else if (r.includes("majin")) {
    abilities.push("Candy Beam", "Molecular Regeneration", "Vaporize Rush");
    advantages.push("Near-immortal elasticity and instant reform", "Ability to absorb opponents' strength and techniques");
    drawbacks.push("Childlike impulsiveness and erratic focus", "Weakness to overwhelming vaporization attacks");
  } else if (r.includes("god") || r.includes("angel") || r.includes("kai")) {
    abilities.push("Divine God Ki Manipulation", "Dimensional Awareness", "Sacred Judgment Strike");
    advantages.push("God Ki pressure overwhelms mortal fighters", "Deep mastery over cosmic laws and longevity");
    drawbacks.push("Restricted by multiversal hierarchy and divine laws", "Life-link or neutrality rules limit full intervention");
  } else {
    abilities.push("Focused Ki Wave", "Afterimage Strike", "High-Speed Martial Combo");
    advantages.push("Disciplined martial arts fundamentals", "Creative technique variation under pressure");
    drawbacks.push("Lower ceiling against cosmic-tier transformations", "Finite stamina pool in prolonged clashes");
  }

  return {
    abilities,
    advantages,
    drawbacks,
    powerStats: computeStats(powerScore, r),
  };
}

export function buildFormProfile(
  characterName: string,
  formName: string
): {
  multiplier: string;
  abilities: string[];
  advantages: string[];
  drawbacks: string[];
} {
  const f = formName.toLowerCase();

  if (f.includes("mastered ultra instinct") || f.includes("perfected ultra instinct")) {
    return {
      multiplier: "Divine Limit Break",
      abilities: ["Autonomous Reflex Dodge", "Silver Dragon Ki Avatar", "Supreme Kamehameha"],
      advantages: ["Body reacts faster than conscious thought", "Peak divine precision and shockwave strikes"],
      drawbacks: ["Severe physical backlash once divine stamina collapses", "Requires absolute emotional tranquility"],
    };
  }
  if (f.includes("ultra instinct")) {
    return {
      multiplier: "Divine Autonomous",
      abilities: ["Unconscious Evasion", "Air-Pressure Punches", "Heat Aura Burst"],
      advantages: ["Near-untouchable defense", "Transcends conventional God Ki speed"],
      drawbacks: ["Offensive strikes still lag slightly in Sign/Omen stage", "High stamina drain"],
    };
  }
  if (f.includes("ultra ego")) {
    return {
      multiplier: "Destroyer Ascension",
      abilities: ["Hakai Aura", "Damage-Fueled Power Surge", "Destruction Orbs"],
      advantages: ["Gets exponentially stronger with every hit taken", "Pure Destroyer intimidation"],
      drawbacks: ["Cumulative bodily damage can knock user out before peak", "Abandons defensive evasion"],
    };
  }
  if (f.includes("beast")) {
    return {
      multiplier: "Awakened Primal Peak",
      abilities: ["Beast Special Beam Cannon", "Sonic Ki Blitz", "Crimson Gaze Aura"],
      advantages: ["Rivals Ultra Instinct speed with overwhelming burst force", "Triggers explosive potential unleash"],
      drawbacks: ["Razor-thin edge before berserk loss of composure"],
    };
  }
  if (f.includes("black")) {
    return {
      multiplier: "10-Year Hyperbolic Leap",
      abilities: ["Black Blitz Strike", "Dark Ki Compression", "Instant One-Shot Rush"],
      advantages: ["Overpowers Ultra Instinct and Ultra Ego simultaneously", "Minimal wasted energy"],
      drawbacks: ["Relies on extreme physical conditioning"],
    };
  }
  if (f.includes("golden")) {
    return {
      multiplier: "Ultimate Evolution",
      abilities: ["Golden Death Beam", "Emperor's Supernova", "True Golden Cage"],
      advantages: ["Massive leap beyond standard Super Saiyan Blue", "Blinding combat speed"],
      drawbacks: ["Rapid stamina depletion if mastered control is incomplete"],
    };
  }
  if (f.includes("orange")) {
    return {
      multiplier: "Shenron Divine Bonus",
      abilities: ["Orange Light Grenade", "Colossal Titan Form", "Shockwave Guard"],
      advantages: ["Immense durability shrug-off against Gamma-level blows", "Amplified physical strikes"],
      drawbacks: ["Giant size can trade agility for raw mass"],
    };
  }
  if (f.includes("blue") && f.includes("kaioken")) {
    return {
      multiplier: "Blue × 20x Kaioken",
      abilities: ["20x God Kamehameha", "Instant Burst Blitz", "Time-Skip Counter"],
      advantages: ["Explosive 20x multiplier stacked on top of God Ki"],
      drawbacks: ["Delayed Onset Ki Disorder risks wrecking Ki control"],
    };
  }
  if (f.includes("blue") || f.includes("ssb") || f.includes("evolution")) {
    return {
      multiplier: "God × 50x",
      abilities: ["God Ki Containment", "Perfected Energy Beams", "Precision Burst"],
      advantages: ["Supreme Ki control allows stacking techniques", "Calm yet immense output"],
      drawbacks: ["Repeated transformations drain reserves rapidly"],
    };
  }
  if (f.includes("god") || f.includes("ssg")) {
    return {
      multiplier: "Divine Base",
      abilities: ["God Bind", "Cellular Healing Pulse", "Dragon Smash"],
      advantages: ["Low stamina burn with divine regeneration", "High agility in slim build"],
      drawbacks: ["Lower raw physical impact than Blue or Beast"],
    };
  }
  if (f.includes("rosé") || f.includes("rose")) {
    return {
      multiplier: "Divine Saiyan",
      abilities: ["Violet Ki Scythe", "Divine Lasso", "Space-Time Rift"],
      advantages: ["Natural God Ki mastery with zero mortal leakage", "Weaponized Ki blades"],
      drawbacks: ["Hubris from believing in divine infallibility"],
    };
  }
  if (f.includes("legendary") || f.includes("full power")) {
    return {
      multiplier: "Limitless Berserk",
      abilities: ["Gigantic Meteor", "Omega Blaster", "Endless Ki Overflow"],
      advantages: ["Continuously regenerating and expanding Ki pool", "Bone-crushing armor durability"],
      drawbacks: ["Complete loss of tactical restraint", "Vulnerable to coordinated finisher beams"],
    };
  }
  if (f.includes("4") || f.includes("ssj4")) {
    return {
      multiplier: "Primal 4000x+",
      abilities: ["10x Kamehameha", "Dragon Fist", "Blutz Wave Mastery"],
      advantages: ["Harnesses Great Ape fury with full mental clarity", "High endurance"],
      drawbacks: ["Requires tail/Blutz synchronization initially"],
    };
  }
  if (f.includes("3") || f.includes("ssj3")) {
    return {
      multiplier: "400x Base",
      abilities: ["True Kamehameha", "Dragon Fist", "Dimensional Scream"],
      advantages: ["Colossal strength and speed jump over SSJ2"],
      drawbacks: ["Brutal Ki bleed makes living bodies burn out quickly"],
    };
  }
  if (f.includes("2") || f.includes("ssj2")) {
    return {
      multiplier: "100x Base",
      abilities: ["Bio-Electric Ki Aura", "Super Kamehameha", "High-Speed Counter"],
      advantages: ["Sharp speed and power boost with manageable drain"],
      drawbacks: ["Aggressive impulse spike in young warriors"],
    };
  }
  if (f.includes("super saiyan") || f.includes("ssj")) {
    return {
      multiplier: "50x Base",
      abilities: ["Golden Ki Flare", "Super Energy Volley", "Sonic Dash"],
      advantages: ["50x combat amplification; minimal drain once mastered"],
      drawbacks: ["Initial emotional rage requirement before Grade 4 mastery"],
    };
  }
  if (f.includes("kaioken")) {
    return {
      multiplier: "2x – 20x",
      abilities: ["Crimson Burst", "Kaioken Assault", "Multiplier Kamehameha"],
      advantages: ["Instant burst multiplier on demand"],
      drawbacks: ["Violent muscle tearing and cardiovascular strain"],
    };
  }

  return {
    multiplier: "Form Awakening",
    abilities: [`${characterName}'s Signature Ki Technique`, "High-Output Energy Burst", "Tactical Aura Guard"],
    advantages: ["Balanced speed, defense, and Ki conservation", "Reliable combat foundation"],
    drawbacks: ["Requires transformation escalation against god-tier threats"],
  };
}

function computeStats(powerScore: number, race: string): PowerStats {
  const norm = Math.min(99, Math.max(45, Math.round((powerScore / 26_000_000) * 100)));
  const isSpeedster = race.includes("angel") || race.includes("saiyan");
  const isTank = race.includes("majin") || race.includes("namek") || race.includes("frieza");
  return {
    strength: Math.min(100, norm + (isTank ? 4 : 2)),
    speed: Math.min(100, norm + (isSpeedster ? 5 : 0)),
    kiControl: Math.min(100, norm + (race.includes("angel") || race.includes("god") ? 8 : 1)),
    durability: Math.min(100, norm + (isTank ? 6 : 1)),
    technique: Math.min(100, Math.max(55, norm + 3)),
  };
}
