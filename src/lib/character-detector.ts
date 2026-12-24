import { CharacterForm, DBCharacter } from "@/types/dragonball";

const FORM_SYNONYMS: { keywords: string[]; matchForm: string[] }[] = [
  { keywords: ["mastered ultra instinct", "mui", "perfected ultra instinct", "pui"], matchForm: ["mastered ultra instinct", "ultra instinct"] },
  { keywords: ["ultra instinct", "ui sign", "omen"], matchForm: ["ultra instinct"] },
  { keywords: ["ultra ego"], matchForm: ["ultra ego"] },
  { keywords: ["beast"], matchForm: ["beast"] },
  { keywords: ["black frieza", "black freezer"], matchForm: ["black"] },
  { keywords: ["golden frieza", "golden freezer", "golden"], matchForm: ["golden"] },
  { keywords: ["orange piccolo", "orange"], matchForm: ["orange"] },
  { keywords: ["super saiyan blue evolution", "ssbe", "royal blue"], matchForm: ["evolution", "blue"] },
  { keywords: ["super saiyan blue", "ssb", "ssjb", "blue"], matchForm: ["ssjb", "blue"] },
  { keywords: ["super saiyan god", "ssg", "ssjg"], matchForm: ["ssjg", "god"] },
  { keywords: ["super saiyan rosé", "super saiyan rose", "rose", "rosé"], matchForm: ["rosé", "rose"] },
  { keywords: ["super saiyan 4", "ssj4", "ss4"], matchForm: ["ssj4", "4"] },
  { keywords: ["super saiyan 3", "ssj3", "ss3"], matchForm: ["ssj3", "3"] },
  { keywords: ["super saiyan 2", "ssj2", "ss2"], matchForm: ["ssj2", "2"] },
  { keywords: ["super saiyan", "ssj", "ss1"], matchForm: ["super saiyan", "ssj"] },
  { keywords: ["legendary", "full power"], matchForm: ["legendary", "full power"] },
  { keywords: ["ultimate", "mystic"], matchForm: ["ultimate"] },
  { keywords: ["kaioken"], matchForm: ["kaioken"] },
];

const CHARACTER_ALIASES: Record<string, string> = {
  kakarot: "goku",
  "son goku": "goku",
  frieza: "freezer",
  "freeza": "freezer",
  cell: "celula",
  krilin: "krillin",
  tien: "tenshinhan",
  "mr satan": "hercule",
  satan: "hercule",
  "c17": "android 17",
  "c18": "android 18",
  "c16": "android 16",
  "vegeto": "vegito",
  "ultra ego": "vegeta",
  "ultra instinct": "goku",
  "beast": "gohan",
  "orange piccolo": "piccolo",
};

export interface DetectedTarget {
  character: DBCharacter;
  form: CharacterForm;
  matchedCharacterExplicitly: boolean;
  matchedFormExplicitly: boolean;
}

export function detectCharacterAndForm(
  prompt: string,
  roster: DBCharacter[],
  fallbackCharacter?: DBCharacter | null
): DetectedTarget | null {
  if (!roster.length) return null;
  const text = prompt.toLowerCase();

  let matchedChar: DBCharacter | undefined;
  let matchedCharacterExplicitly = false;

  // 1. Direct character name search (prefer longest name match so "Goku Black" wins over "Goku", "Future Gohan" wins over "Gohan")
  const sortedByNameLen = [...roster].sort((a, b) => b.name.length - a.name.length);
  for (const char of sortedByNameLen) {
    const cname = char.name.toLowerCase();
    // Use word-boundary-friendly check
    const escaped = cname.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(^|\\b|\\s)${escaped}(\\b|\\s|$|\\?|!|,|\\.)`, "i");
    if (regex.test(text)) {
      matchedChar = char;
      matchedCharacterExplicitly = true;
      break;
    }
  }

  // 2. Check aliases if not directly matched
  if (!matchedChar) {
    for (const [alias, targetName] of Object.entries(CHARACTER_ALIASES)) {
      if (text.includes(alias)) {
        matchedChar = roster.find((c) => c.name.toLowerCase().includes(targetName));
        if (matchedChar) {
          matchedCharacterExplicitly = true;
          break;
        }
      }
    }
  }

  // 3. Fallback to currently active character or Goku
  if (!matchedChar) {
    matchedChar =
      fallbackCharacter ||
      roster.find((c) => c.name.toLowerCase() === "goku") ||
      roster[0];
  }

  // 4. Detect requested transformation form
  let matchedForm: CharacterForm | undefined;
  let matchedFormExplicitly = false;

  // First check exact form names on the matched character
  const sortedForms = [...matchedChar.forms].sort((a, b) => b.name.length - a.name.length);
  for (const form of sortedForms) {
    if (!form.isBase && text.includes(form.name.toLowerCase())) {
      matchedForm = form;
      matchedFormExplicitly = true;
      break;
    }
  }

  // Then check form synonyms (e.g., "ultra instinct", "ssjb", "beast", "ssj3")
  if (!matchedForm) {
    for (const rule of FORM_SYNONYMS) {
      if (rule.keywords.some((kw) => text.includes(kw))) {
        const found = matchedChar.forms.find((f) =>
          rule.matchForm.some((mf) => f.name.toLowerCase().includes(mf))
        );
        if (found) {
          matchedForm = found;
          matchedFormExplicitly = true;
          break;
        }
      }
    }
  }

  if (!matchedForm) {
    matchedForm = matchedChar.forms[0];
  }

  return {
    character: matchedChar,
    form: matchedForm,
    matchedCharacterExplicitly,
    matchedFormExplicitly,
  };
}
