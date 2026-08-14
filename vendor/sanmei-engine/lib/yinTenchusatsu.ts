import type { TenchusatsuSpecialCondition, YinCharacterPosition, YinPillarPosition, YinTenchusatsu } from "./types";

const fallbackCharacterByTenchusatsu: Record<string, { pillar: YinPillarPosition; character: YinCharacterPosition }> = {
  子丑天中殺: { pillar: "year", character: "stem" },
  午未天中殺: { pillar: "month", character: "stem" },
  辰巳天中殺: { pillar: "day", character: "stem" },
  戌亥天中殺: { pillar: "month", character: "branch" },
  申酉天中殺: { pillar: "day", character: "branch" },
  寅卯天中殺: { pillar: "year", character: "branch" },
};

function addColumn(columns: YinTenchusatsu["columns"], pillar: YinPillarPosition, reason: string) {
  const current = columns[pillar];
  if (current) {
    current.reasons.push(reason);
    return;
  }
  columns[pillar] = { pillar, reasons: [reason] };
}

export function calculateYinTenchusatsuOverlay({
  tenchusatsuName,
  specialConditions,
}: {
  tenchusatsuName: string;
  specialConditions: TenchusatsuSpecialCondition[];
}): YinTenchusatsu {
  const columns: YinTenchusatsu["columns"] = {};

  if (specialConditions.includes("生月天中殺")) addColumn(columns, "month", "生月天中殺");
  if (specialConditions.includes("生年天中殺")) addColumn(columns, "year", "生年天中殺");
  if (specialConditions.includes("生日天中殺")) addColumn(columns, "day", "生日天中殺");

  const hasColumnOverlay = Object.keys(columns).length > 0;
  if (hasColumnOverlay) return { columns, characters: [] };

  const fallback = fallbackCharacterByTenchusatsu[tenchusatsuName];
  return {
    columns,
    characters: fallback ? [{ ...fallback, reason: tenchusatsuName }] : [],
  };
}
