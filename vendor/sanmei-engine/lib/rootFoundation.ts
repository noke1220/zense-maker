import type { EnergyElement, RootFoundation } from "./types";

type Pillar = "year" | "month" | "day";
type HiddenStemStage = "initial" | "middle" | "main";
type HiddenStems = Record<Pillar, {
  stems: Array<{ stage: HiddenStemStage; stem: string }>;
}>;

const stemGroups: Array<{ element: EnergyElement; stems: [string, string] }> = [
  { element: "wood", stems: ["甲", "乙"] },
  { element: "fire", stems: ["丙", "丁"] },
  { element: "earth", stems: ["戊", "己"] },
  { element: "metal", stems: ["庚", "辛"] },
  { element: "water", stems: ["壬", "癸"] },
];

export function calculateRootFoundation(dayStem: string, hiddenStems: HiddenStems): RootFoundation {
  const group = stemGroups.find((item) => item.stems.includes(dayStem));
  if (!group) throw new Error(`根基法を判定できない日干です: ${dayStem}`);

  const roots = (Object.entries(hiddenStems) as Array<[Pillar, HiddenStems[Pillar]]>).flatMap(([pillar, entry]) =>
    entry.stems
      .filter((item) => group.stems.includes(item.stem))
      .map((item) => ({ pillar, stage: item.stage, stem: item.stem })),
  );
  const rooted = roots.length > 0;

  return {
    dayStem,
    dayElement: group.element,
    matchingStems: [...group.stems],
    roots,
    rooted,
    rootLabel: rooted ? "有根" : "無根",
    fortuneType: rooted ? "主運" : "従運",
  };
}
