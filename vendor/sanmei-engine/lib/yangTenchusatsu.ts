import type {
  HumanStarChartPosition,
  TenchusatsuSpecialCondition,
  YangTenchusatsu,
  YangTenchusatsuIntensity,
} from "./types";

const allPositions: HumanStarChartPosition[] = ["companion", "north", "early", "west", "center", "east", "late", "south", "middle"];
const intensityRank: Record<YangTenchusatsuIntensity, number> = { weak: 1, medium: 2, strong: 3 };

function addCell(
  cells: YangTenchusatsu["cells"],
  position: HumanStarChartPosition,
  intensity: YangTenchusatsuIntensity,
  reason: string,
) {
  const current = cells[position];
  if (!current || intensityRank[intensity] > intensityRank[current.intensity]) {
    cells[position] = { position, intensity, reasons: current ? [...current.reasons, reason] : [reason] };
    return;
  }
  if (current.intensity === intensity) current.reasons.push(reason);
}

function addAll(cells: YangTenchusatsu["cells"], intensity: YangTenchusatsuIntensity, reason: string) {
  for (const position of allPositions) addCell(cells, position, intensity, reason);
}

export function calculateYangTenchusatsuOverlay({
  tenchusatsuName,
  specialConditions,
}: {
  tenchusatsuName: string;
  specialConditions: TenchusatsuSpecialCondition[];
}): YangTenchusatsu {
  const cells: YangTenchusatsu["cells"] = {};

  switch (tenchusatsuName) {
    case "子丑天中殺":
      addCell(cells, "north", "medium", tenchusatsuName);
      break;
    case "午未天中殺":
      addCell(cells, "south", "medium", tenchusatsuName);
      break;
    case "寅卯天中殺":
      addCell(cells, "east", "medium", tenchusatsuName);
      break;
    case "申酉天中殺":
      addCell(cells, "west", "medium", tenchusatsuName);
      break;
    case "戌亥天中殺":
      addCell(cells, "center", "medium", tenchusatsuName);
      break;
    case "辰巳天中殺":
      addAll(cells, "weak", tenchusatsuName);
      break;
  }

  if (specialConditions.includes("生月天中殺")) {
    addCell(cells, "south", "strong", "生月天中殺");
    addCell(cells, "center", "medium", "生月天中殺");
    addCell(cells, "middle", "medium", "生月天中殺");
  }

  if (specialConditions.includes("生年天中殺")) {
    addCell(cells, "north", "strong", "生年天中殺");
    addCell(cells, "early", "medium", "生年天中殺");
    addCell(cells, "east", "medium", "生年天中殺");
  }

  if (specialConditions.includes("生日天中殺")) {
    addAll(cells, "weak", "生日天中殺");
    addCell(cells, "west", "medium", "生日天中殺");
    addCell(cells, "late", "medium", "生日天中殺");
  }

  if (specialConditions.includes("日座天中殺")) {
    addCell(cells, "west", "strong", "日座天中殺");
  }

  return { cells };
}
