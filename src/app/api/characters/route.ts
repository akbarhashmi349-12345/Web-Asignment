import { NextResponse } from "next/server";
import { getCharactersFromDbOrApi } from "@/lib/dragonball-sync";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = (searchParams.get("search") || "").trim().toLowerCase();

    const { characters, fromSupabase, sourceMode } = await getCharactersFromDbOrApi();

    const filtered = search
      ? characters.filter(
          (c) =>
            c.name.toLowerCase().includes(search) ||
            c.race.toLowerCase().includes(search) ||
            c.affiliation.toLowerCase().includes(search) ||
            c.forms.some((f) => f.name.toLowerCase().includes(search))
        )
      : characters;

    return NextResponse.json({
      total: filtered.length,
      allTotal: characters.length,
      fromSupabase,
      sourceMode,
      characters: filtered,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: "Failed to load characters",
        details: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
