import { NextResponse } from "next/server";
import { syncDragonBallRoster } from "@/lib/dragonball-sync";

export async function POST() {
  try {
    const result = await syncDragonBallRoster(true);
    return NextResponse.json({
      ok: true,
      count: result.characters.length,
      syncedToSupabase: result.syncedToSupabase,
      sourceMode: result.sourceMode,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Sync failed",
      },
      { status: 500 }
    );
  }
}
