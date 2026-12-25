import { NextResponse } from "next/server";
import { detectCharacterAndForm } from "@/lib/character-detector";
import { getCharactersFromDbOrApi } from "@/lib/dragonball-sync";
import { getSupabaseServer } from "@/lib/supabase";

interface ChatRequestBody {
  message: string;
  sessionId?: string;
  activeCharacterId?: number | null;
}

function generateLocalPersonaReply(
  userMessage: string,
  characterName: string,
  formName: string,
  ki: string,
  race: string,
  abilities: string[],
  advantages: string[],
  drawbacks: string[],
  description: string
): string {
  const lower = userMessage.toLowerCase();
  const isFormQuery =
    lower.includes("form") ||
    lower.includes("strong") ||
    lower.includes("power") ||
    lower.includes("instinct") ||
    lower.includes("ego") ||
    lower.includes("beast") ||
    lower.includes("blue") ||
    lower.includes("saiyan") ||
    lower.includes("drawback") ||
    lower.includes("weakness");

  const greeting =
    characterName.toLowerCase().includes("vegeta")
      ? `Hmph! You dare summon the Prince of all Saiyans in ${formName}? Listen closely.`
      : characterName.toLowerCase().includes("goku")
        ? `Hey! It's me, Goku—powered up in ${formName}! Let's talk training and battles!`
        : characterName.toLowerCase().includes("freezer") ||
            characterName.toLowerCase().includes("frieza")
          ? `Ohohoho! Witness the supreme terror of ${characterName} in ${formName}.`
          : characterName.toLowerCase().includes("piccolo")
            ? `Stay focused. As ${characterName} (${formName}), here is my tactical assessment.`
            : `${characterName} stepping onto the battlefield in ${formName}!`;

  if (isFormQuery) {
    return `${greeting}\n\nIn **${formName}**, my Ki registers at **${ki}** (${race}).\n• **Signature Techniques:** ${abilities.slice(0, 3).join(", ")}.\n• **Battle Advantages:** ${advantages[0] || "Explosive Ki surge and combat speed."}\n• **Key Drawbacks:** ${drawbacks[0] || "Intense stamina demand under prolonged clashes."}\n\n${description}`;
  }

  return `${greeting}\n\nYou asked: "${userMessage}". Drawing on my ${formName} state (Ki: **${ki}**), my edge comes from ${abilities.slice(0, 2).join(" and ")}. ${advantages[0] || ""} Just remember the risk: ${drawbacks[0] || "pushing past mortal limits always carries a cost."}`;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("sessionId") || "default";

  const supabase = getSupabaseServer();
  if (!supabase) {
    return NextResponse.json({ messages: [], fromSupabase: false });
  }

  const { data, error } = await supabase
    .from("chat_history")
    .select("*")
    .eq("session_id", sessionId)
    .order("created_at", { ascending: true })
    .limit(50);

  if (error) {
    return NextResponse.json({ messages: [], fromSupabase: false, error: error.message });
  }

  const messages = (data || []).map((row) => ({
    id: row.id,
    sessionId: row.session_id,
    role: row.role,
    message: row.message,
    characterId: row.character_id,
    characterName: row.character_name,
    formName: row.form_name,
    modelUsed: row.model_used,
    createdAt: row.created_at,
  }));

  return NextResponse.json({ messages, fromSupabase: true });
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("sessionId") || "default";
  const supabase = getSupabaseServer();
  if (supabase) {
    await supabase.from("chat_history").delete().eq("session_id", sessionId);
  }
  return NextResponse.json({ ok: true });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as ChatRequestBody;
    const message = (body.message || "").trim();
    const sessionId = body.sessionId || "default";

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const { characters } = await getCharactersFromDbOrApi();
    const fallbackChar = body.activeCharacterId
      ? characters.find((c) => c.id === body.activeCharacterId) || null
      : null;

    const detected = detectCharacterAndForm(message, characters, fallbackChar);
    if (!detected) {
      return NextResponse.json({ error: "Roster unavailable" }, { status: 500 });
    }

    const { character, form } = detected;

    const openRouterKey = process.env.OPENROUTER_API_KEY;
    const hasOpenRouter = Boolean(
      openRouterKey && !openRouterKey.includes("your-openrouter-api-key")
    );

    let replyText = "";
    let modelUsed = "dbz-lore-persona-engine";

    if (hasOpenRouter) {
      const requestedModel = process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini";
      const systemPrompt = [
        `You are ${character.name} from Dragon Ball, currently transformed into "${form.name}".`,
        'Always reply only in same language as the user message.English question , english reply. Roman Urdu question, Roman Urdu Reply.'        `Speak strictly in-character with authentic Dragon Ball personality, intensity, and lore accuracy.`,
        `Character telemetry: Race=${character.race}, Affiliation=${character.affiliation}, Origin=${character.originPlanet}, Form Ki=${form.ki}.`,
        `Abilities: ${[...form.abilities, ...character.abilities].slice(0, 5).join(", ")}.`,
        `Advantages: ${form.advantages.join("; ")}.`,
        `Drawbacks: ${form.drawbacks.join("; ")}.`,
        `Lore: ${character.description}`,
        `Keep your answer engaging, clear, concise (under 150 words), and insightful for fans.`,
      ].join("\n");

      try {
        const orRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${openRouterKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
            "X-Title": "DBZ Universe",
          },
          body: JSON.stringify({
            model: requestedModel,
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: message },
            ],
            temperature: 0.75,
            max_tokens: 320,
          }),
        });

        if (orRes.ok) {
          const data = await orRes.json();
          const content = data?.choices?.[0]?.message?.content;
          if (content && typeof content === "string") {
            replyText = content.trim();
            modelUsed = data?.model || requestedModel;
          }
        }
      } catch {
        // Gracefully fall back to persona engine below
      }
    }

    if (!replyText) {
      replyText = generateLocalPersonaReply(
        message,
        character.name,
        form.name,
        form.ki,
        character.race,
        [...form.abilities, ...character.abilities],
        [...form.advantages, ...character.advantages],
        [...form.drawbacks, ...character.drawbacks],
        character.description
      );
    }

    const now = new Date().toISOString();
    const supabase = getSupabaseServer();
    let savedToSupabase = false;

    if (supabase) {
      try {
        const { error } = await supabase.from("chat_history").insert([
          {
            session_id: sessionId,
            role: "user",
            message,
            character_id: character.id,
            character_name: character.name,
            form_name: form.name,
            model_used: null,
          },
          {
            session_id: sessionId,
            role: "assistant",
            message: replyText,
            character_id: character.id,
            character_name: character.name,
            form_name: form.name,
            model_used: modelUsed,
          },
        ]);
        if (!error) savedToSupabase = true;
      } catch {
        savedToSupabase = false;
      }
    }

    return NextResponse.json({
      reply: replyText,
      characterId: character.id,
      characterName: character.name,
      formId: form.id,
      formName: form.name,
      modelUsed,
      usedOpenRouter: modelUsed !== "dbz-lore-persona-engine",
      savedToSupabase,
      createdAt: now,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Chat failure" },
      { status: 500 }
    );
  }
}
