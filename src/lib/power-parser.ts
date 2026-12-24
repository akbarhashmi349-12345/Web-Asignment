const SCALE_MAP: Record<string, number> = {
  thousand: 1e3,
  million: 1e6,
  billion: 1e9,
  trillion: 1e12,
  quadrillion: 1e15,
  quintillion: 1e18,
  sextillion: 1e21,
  septillion: 1e24,
  octillion: 1e27,
  nonillion: 1e30,
  decillion: 1e33,
  undecillion: 1e36,
  duodecillion: 1e39,
  googol: 1e50,
  googolplex: 1e60,
};

/**
 * Converts Dragon Ball API ki strings (e.g. "60.000.000", "90 Septillion", "19.84 Septillion")
 * into a sortable logarithmic-friendly integer power score (0 - 9,999,999,999) for Supabase BIGINT & UI ranking.
 */
export function parseKiToScore(kiRaw?: string | null): number {
  if (!kiRaw) return 1000;
  const normalized = kiRaw.trim().toLowerCase();
  if (
    !normalized ||
    normalized === "unknown" ||
    normalized === "n/a" ||
    normalized === "none"
  ) {
    return 1200;
  }

  // Check for named large-number scales
  for (const [unit, multiplier] of Object.entries(SCALE_MAP)) {
    if (normalized.includes(unit)) {
      const numMatch = normalized.match(/[\d.,]+/);
      const base = numMatch ? parseFloat(numMatch[0].replace(/,/g, "")) : 1;
      const val = (Number.isFinite(base) ? base : 1) * multiplier;
      // Log-compressed score preserving exact ordering across extreme DBZ scales
      return Math.round(Math.log10(Math.max(val, 10)) * 1_000_000);
    }
  }

  // Standard formatted numbers like "60.000.000" or "530,000"
  const dotGroups = normalized.split(".");
  let numeric = 0;
  if (dotGroups.length > 2) {
    // European thousands separator used by dragonball-api.com ("60.000.000")
    numeric = parseFloat(normalized.replace(/\./g, "").replace(/,/g, ""));
  } else {
    numeric = parseFloat(normalized.replace(/,/g, ""));
  }

  if (!Number.isFinite(numeric) || numeric <= 0) {
    return 1500;
  }

  return Math.round(Math.log10(Math.max(numeric, 10)) * 1_000_000);
}

export function formatScoreTier(score: number): string {
  if (score >= 25_000_000) return "OMNIVERSAL / ANGELIC";
  if (score >= 22_000_000) return "GOD OF DESTRUCTION TIER";
  if (score >= 18_000_000) return "DIVINE MULTIVERSAL";
  if (score >= 13_000_000) return "GALACTIC / MAJIN TIER";
  if (score >= 8_000_000) return "PLANETARY / SUPER SAIYAN";
  if (score >= 5_000_000) return "ELITE WARRIOR";
  return "MARTIAL ARTIST";
}
