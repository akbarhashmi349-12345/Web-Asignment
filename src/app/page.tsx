import DBZUniverseApp from "@/components/DBZUniverseApp";
import { getCharactersFromDbOrApi } from "@/lib/dragonball-sync";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { characters, sourceMode } = await getCharactersFromDbOrApi();

  return (
    <DBZUniverseApp
      initialCharacters={characters}
      initialSourceMode={sourceMode}
    />
  );
}
