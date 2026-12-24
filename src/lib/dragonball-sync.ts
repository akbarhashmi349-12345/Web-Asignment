import { resolveAuraConfig } from "./aura";
import { buildCharacterProfile, buildFormProfile } from "./character-profiles";
import { parseKiToScore } from "./power-parser";
import { getSupabaseServer, isSupabaseConfigured } from "./supabase";
import { CANONICAL_EXPANSION_ROSTER } from "@/data/canonical-roster";
import { FALLBACK_API_CHARACTERS } from "@/data/fallback-api-characters";
import { CharacterForm, DBCharacter } from "@/types/dragonball";

interface RawApiTransformation {
  id: number;
  name: string;
  image?: string;
  ki?: string;
  character?: { id?: number; name?: string } | number;
}

interface RawApiCharacter {
  id: number;
  name: string;
  ki?: string;
  maxKi?: string;
  race?: string;
  gender?: string;
  description?: string;
  image?: string;
  affiliation?: string;
  originPlanet?: { name?: string } | string;
  transformations?: RawApiTransformation[];
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function buildFormsForCharacter(
  charId: number,
  charName: string,
  race: string,
  baseKi: string,
  baseImage: string,
  rawForms: { name: string; ki?: string; image?: string }[]
): CharacterForm[] {
  const forms: CharacterForm[] = [];
  const seenNames = new Set<string>();

  const addForm = (
    name: string,
    ki: string,
    image: string,
    isBase: boolean,
    sortOrder: number
  ) => {
    const norm = name.trim().toLowerCase();
    if (!norm || seenNames.has(norm)) return;
    seenNames.add(norm);

    const aura = resolveAuraConfig(charName, name, race);
    const fProfile = buildFormProfile(charName, name);
    const score = parseKiToScore(ki || baseKi);

    forms.push({
      id: `${charId}-${slugify(name)}`,
      characterId: charId,
      name: name.trim(),
      ki: ki || baseKi || "Unknown",
      powerScore: score,
      multiplier: isBase ? "1x Base" : fProfile.multiplier,
      image: image || baseImage,
      auraPrimary: aura.primary,
      auraSecondary: aura.secondary,
      auraStyle: aura.style,
      blastName: aura.blastName,
      description: isBase
        ? `${charName}'s natural baseline combat state.`
        : `${charName} ascends into ${name.trim()}, amplifying Ki output to ${ki || "immense levels"}.`,
      abilities: fProfile.abilities,
      advantages: fProfile.advantages,
      drawbacks: fProfile.drawbacks,
      isBase,
      sortOrder,
    });
  };

  // Always provide Base Form first
  addForm("Base Form", baseKi || "Unknown", baseImage, true, 0);

  rawForms.forEach((f, idx) => {
    addForm(f.name, f.ki || baseKi, f.image || baseImage, false, idx + 1);
  });

  // Ensure signature canonical forms exist without duplicating API forms
  const hasFormMatching = (needle: string) =>
    forms.some((f) => f.name.toLowerCase().includes(needle));

  const lower = charName.toLowerCase();
  if (lower === "goku") {
    if (!hasFormMatching("ssj") && !hasFormMatching("super saiyan")) {
      addForm("Super Saiyan", "3 Billion", "https://dragonball-api.com/transformaciones/goku_ssj.webp", false, 90);
    }
    if (!hasFormMatching("ssjb") && !hasFormMatching("blue")) {
      addForm("Super Saiyan Blue", "45 Sextillion", "https://dragonball-api.com/transformaciones/goku_ssjb.webp", false, 91);
    }
    if (!hasFormMatching("ultra instinct")) {
      addForm("Mastered Ultra Instinct", "90 Septillion", "https://dragonball-api.com/transformaciones/goku_ultra.webp", false, 92);
    }
  } else if (lower === "vegeta") {
    if (!hasFormMatching("ultra ego") && !hasFormMatching("mega instinto")) {
      addForm("Ultra Ego", "88 Septillion", "https://dragonball-api.com/transformaciones/vegeta%20mega%20instinto.webp", false, 91);
    }
  } else if (lower === "piccolo") {
    if (!hasFormMatching("orange")) {
      addForm("Orange Piccolo", "280 Septillion", "https://dragonball-api.com/transformaciones/picolo%20orange.webp", false, 91);
    }
  } else if (lower === "freezer" || lower === "frieza") {
    if (!hasFormMatching("golden")) {
      addForm("Golden Frieza", "52.71 Septillion", baseImage, false, 90);
    }
    if (!hasFormMatching("black")) {
      addForm("Black Frieza", "450 Septillion", baseImage, false, 91);
    }
  }

  return forms;
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 8000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchAllFromDragonBallApi(): Promise<DBCharacter[]> {
  const baseUrl = "https://dragonball-api.com/api";

  // 1. Fetch paginated characters list
  const firstPage = await fetchJsonWithTimeout<{
    items: RawApiCharacter[];
    meta?: { totalPages?: number };
  }>(`${baseUrl}/characters?page=1&limit=100`);

  let allRawChars: RawApiCharacter[] = [...(firstPage.items || [])];
  const totalCharPages = firstPage.meta?.totalPages || 1;

  if (totalCharPages > 1) {
    const pagePromises = [];
    for (let p = 2; p <= totalCharPages; p++) {
      pagePromises.push(
        fetchJsonWithTimeout<{ items: RawApiCharacter[] }>(
          `${baseUrl}/characters?page=${p}&limit=100`
        )
      );
    }
    const restPages = await Promise.allSettled(pagePromises);
    for (const res of restPages) {
      if (res.status === "fulfilled" && res.value.items) {
        allRawChars = allRawChars.concat(res.value.items);
      }
    }
  }

  // 2. Fetch detailed character records (includes transformations + originPlanet) in parallel batches
  const detailedChars: RawApiCharacter[] = [];
  const batchSize = 15;
  for (let i = 0; i < allRawChars.length; i += batchSize) {
    const batch = allRawChars.slice(i, i + batchSize);
    const results = await Promise.allSettled(
      batch.map((c) => fetchJsonWithTimeout<RawApiCharacter>(`${baseUrl}/characters/${c.id}`, 6000))
    );
    results.forEach((res, idx) => {
      if (res.status === "fulfilled" && res.value?.id) {
        detailedChars.push(res.value);
      } else {
        detailedChars.push(batch[idx]);
      }
    });
  }

  // 3. Also fetch /transformations endpoint to ensure zero transformations are missed
  const extraTransformsByCharName = new Map<string, RawApiTransformation[]>();
  try {
    const tFirst = await fetchJsonWithTimeout<{
      items: RawApiTransformation[];
      meta?: { totalPages?: number };
    }>(`${baseUrl}/transformations?page=1&limit=100`);
    let allTransforms = [...(tFirst.items || [])];
    const totalTPages = tFirst.meta?.totalPages || 1;
    for (let p = 2; p <= totalTPages; p++) {
      const tPage = await fetchJsonWithTimeout<{ items: RawApiTransformation[] }>(
        `${baseUrl}/transformations?page=${p}&limit=100`
      );
      allTransforms = allTransforms.concat(tPage.items || []);
    }
    for (const t of allTransforms) {
      const charNameGuess =
        typeof t.character === "object" && t.character?.name
          ? t.character.name.toLowerCase()
          : t.name.split(" ")[0].toLowerCase();
      const arr = extraTransformsByCharName.get(charNameGuess) || [];
      arr.push(t);
      extraTransformsByCharName.set(charNameGuess, arr);
    }
  } catch {
    // Non-fatal if /transformations fails; individual character records already have them
  }

  return detailedChars.map((c) => {
    const race = c.race || "Unknown";
    const originPlanet =
      typeof c.originPlanet === "object"
        ? c.originPlanet?.name || "Unknown"
        : c.originPlanet || "Unknown";

    const rawTransforms = [
      ...(c.transformations || []),
      ...(extraTransformsByCharName.get(c.name.toLowerCase()) || []),
    ];

    const forms = buildFormsForCharacter(
      c.id,
      c.name,
      race,
      c.ki || "Unknown",
      c.image || "",
      rawTransforms.map((t) => ({ name: t.name, ki: t.ki, image: t.image }))
    );

    const maxFormScore = forms.reduce(
      (max, f) => Math.max(max, f.powerScore),
      parseKiToScore(c.maxKi || c.ki)
    );

    const profile = buildCharacterProfile(c.name, race, maxFormScore);

    return {
      id: c.id,
      slug: `${slugify(c.name)}-${c.id}`,
      name: c.name,
      ki: c.ki || "Unknown",
      maxKi: c.maxKi || c.ki || "Unknown",
      powerScore: maxFormScore,
      race,
      gender: c.gender || "Unknown",
      affiliation: c.affiliation || "Independent",
      originPlanet,
      description: c.description || `${c.name} of the Dragon Ball Universe.`,
      image: c.image || "",
      abilities: profile.abilities,
      advantages: profile.advantages,
      drawbacks: profile.drawbacks,
      powerStats: profile.powerStats,
      source: "dragonball-api",
      forms,
    };
  });
}

function buildExpansionCharacters(existingNames: Set<string>): DBCharacter[] {
  const result: DBCharacter[] = [];
  for (const seed of CANONICAL_EXPANSION_ROSTER) {
    const key = seed.name.toLowerCase().trim();
    if (existingNames.has(key)) continue;
    existingNames.add(key);

    const forms = buildFormsForCharacter(
      seed.id,
      seed.name,
      seed.race,
      seed.ki,
      seed.image,
      seed.forms
    );
    const maxScore = forms.reduce(
      (max, f) => Math.max(max, f.powerScore),
      parseKiToScore(seed.maxKi || seed.ki)
    );
    const profile = buildCharacterProfile(seed.name, seed.race, maxScore);

    result.push({
      id: seed.id,
      slug: `${slugify(seed.name)}-${seed.id}`,
      name: seed.name,
      ki: seed.ki,
      maxKi: seed.maxKi,
      powerScore: maxScore,
      race: seed.race,
      gender: seed.gender,
      affiliation: seed.affiliation,
      originPlanet: seed.originPlanet,
      description: seed.description,
      image: seed.image,
      abilities: profile.abilities,
      advantages: profile.advantages,
      drawbacks: profile.drawbacks,
      powerStats: profile.powerStats,
      source: "canonical-expansion",
      forms,
    });
  }
  return result;
}

// Server-side in-memory cache so repeated requests are instantaneous
let memoryRosterCache: { characters: DBCharacter[]; fetchedAt: number; sourceMode: string } | null =
  null;

export async function syncDragonBallRoster(forceRefresh = false): Promise<{
  characters: DBCharacter[];
  syncedToSupabase: boolean;
  sourceMode: string;
}> {
  if (!forceRefresh && memoryRosterCache && Date.now() - memoryRosterCache.fetchedAt < 1000 * 60 * 15) {
    return {
      characters: memoryRosterCache.characters,
      syncedToSupabase: isSupabaseConfigured(),
      sourceMode: memoryRosterCache.sourceMode,
    };
  }

  let apiChars: DBCharacter[] = [];
  let sourceMode = "dragonball-api-live";

  try {
    apiChars = await fetchAllFromDragonBallApi();
    if (apiChars.length === 0) throw new Error("Empty API response");
  } catch {
    sourceMode = "fallback-mirror";
    apiChars = FALLBACK_API_CHARACTERS.map((seed) => {
      const forms = buildFormsForCharacter(
        seed.id,
        seed.name,
        seed.race,
        seed.ki,
        seed.image,
        seed.forms
      );
      const maxScore = forms.reduce(
        (max, f) => Math.max(max, f.powerScore),
        parseKiToScore(seed.maxKi || seed.ki)
      );
      const profile = buildCharacterProfile(seed.name, seed.race, maxScore);
      return {
        id: seed.id,
        slug: `${slugify(seed.name)}-${seed.id}`,
        name: seed.name,
        ki: seed.ki,
        maxKi: seed.maxKi,
        powerScore: maxScore,
        race: seed.race,
        gender: seed.gender,
        affiliation: seed.affiliation,
        originPlanet: seed.originPlanet,
        description: seed.description,
        image: seed.image,
        abilities: profile.abilities,
        advantages: profile.advantages,
        drawbacks: profile.drawbacks,
        powerStats: profile.powerStats,
        source: "dragonball-api",
        forms,
      };
    });
  }

  const seenNames = new Set(apiChars.map((c) => c.name.toLowerCase().trim()));
  const expansion = buildExpansionCharacters(seenNames);
  const fullRoster = [...apiChars, ...expansion];

  // Auto-fill Supabase tables (characters + forms) if configured
  let syncedToSupabase = false;
  const supabase = getSupabaseServer();
  if (supabase) {
    try {
      const charRows = fullRoster.map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        ki: c.ki,
        max_ki: c.maxKi,
        power_score: c.powerScore,
        race: c.race,
        gender: c.gender,
        affiliation: c.affiliation,
        origin_planet: c.originPlanet,
        description: c.description,
        image: c.image,
        abilities: c.abilities,
        advantages: c.advantages,
        drawbacks: c.drawbacks,
        power_stats: c.powerStats,
        source: c.source,
        updated_at: new Date().toISOString(),
      }));

      const { error: charErr } = await supabase
        .from("characters")
        .upsert(charRows, { onConflict: "id" });

      if (!charErr) {
        const formRows = fullRoster.flatMap((c) =>
          c.forms.map((f) => ({
            id: f.id,
            character_id: f.characterId,
            name: f.name,
            ki: f.ki,
            power_score: f.powerScore,
            multiplier: f.multiplier,
            image: f.image,
            aura_primary: f.auraPrimary,
            aura_secondary: f.auraSecondary,
            aura_style: f.auraStyle,
            blast_name: f.blastName,
            description: f.description,
            abilities: f.abilities,
            advantages: f.advantages,
            drawbacks: f.drawbacks,
            is_base: f.isBase,
            sort_order: f.sortOrder,
          }))
        );

        // Batch upsert forms in chunks of 200
        for (let i = 0; i < formRows.length; i += 200) {
          await supabase
            .from("forms")
            .upsert(formRows.slice(i, i + 200), { onConflict: "id" });
        }
        syncedToSupabase = true;
      }
    } catch {
      syncedToSupabase = false;
    }
  }

  memoryRosterCache = {
    characters: fullRoster,
    fetchedAt: Date.now(),
    sourceMode,
  };

  return { characters: fullRoster, syncedToSupabase, sourceMode };
}

export async function getCharactersFromDbOrApi(): Promise<{
  characters: DBCharacter[];
  fromSupabase: boolean;
  sourceMode: string;
}> {
  const supabase = getSupabaseServer();
  if (supabase) {
    try {
      const { data: chars, error } = await supabase
        .from("characters")
        .select("*, forms(*)")
        .order("id", { ascending: true });

      if (!error && chars && chars.length >= 100) {
        const mapped: DBCharacter[] = chars.map((row) => ({
          id: row.id,
          slug: row.slug,
          name: row.name,
          ki: row.ki,
          maxKi: row.max_ki,
          powerScore: Number(row.power_score || 0),
          race: row.race,
          gender: row.gender,
          affiliation: row.affiliation,
          originPlanet: row.origin_planet,
          description: row.description,
          image: row.image,
          abilities: row.abilities || [],
          advantages: row.advantages || [],
          drawbacks: row.drawbacks || [],
          powerStats: row.power_stats || {
            strength: 70,
            speed: 70,
            kiControl: 70,
            durability: 70,
            technique: 70,
          },
          source: row.source,
          forms: (row.forms || [])
            .sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order)
            .map((f: Record<string, unknown>) => ({
              id: String(f.id),
              characterId: Number(f.character_id),
              name: String(f.name),
              ki: String(f.ki),
              powerScore: Number(f.power_score || 0),
              multiplier: String(f.multiplier || "1x"),
              image: String(f.image || row.image),
              auraPrimary: String(f.aura_primary || "#ff6b00"),
              auraSecondary: String(f.aura_secondary || "#00a8ff"),
              auraStyle: f.aura_style as CharacterForm["auraStyle"],
              blastName: String(f.blast_name || "Ki Blast"),
              description: String(f.description || ""),
              abilities: (f.abilities as string[]) || [],
              advantages: (f.advantages as string[]) || [],
              drawbacks: (f.drawbacks as string[]) || [],
              isBase: Boolean(f.is_base),
              sortOrder: Number(f.sort_order || 0),
            })),
        }));
        return { characters: mapped, fromSupabase: true, sourceMode: "supabase-db" };
      }
    } catch {
      // Fall through to auto-sync
    }
  }

  const synced = await syncDragonBallRoster(false);
  return {
    characters: synced.characters,
    fromSupabase: synced.syncedToSupabase,
    sourceMode: synced.sourceMode,
  };
}
