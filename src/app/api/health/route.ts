import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  const openRouterConfigured = Boolean(
    process.env.OPENROUTER_API_KEY &&
      !process.env.OPENROUTER_API_KEY.includes("your-openrouter-api-key")
  );

  return NextResponse.json({
    status: "online",
    supabaseConfigured: isSupabaseConfigured(),
    openRouterConfigured,
    dragonBallApi: "https://dragonball-api.com/api",
  });
}
