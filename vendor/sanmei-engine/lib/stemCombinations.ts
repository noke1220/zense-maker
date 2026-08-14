import type { HeavenlyStemCombination, HeavenlyStemTransformedPillars } from "./types";

const stemCombinationTable = [
  { stems: ["甲", "己"], transformsTo: "土" },
  { stems: ["乙", "庚"], transformsTo: "金" },
  { stems: ["丙", "辛"], transformsTo: "水" },
  { stems: ["丁", "壬"], transformsTo: "木" },
  { stems: ["戊", "癸"], transformsTo: "火" },
] as const;

const pillarLabels = { year: "年干", month: "月干", day: "日干" } as const;
const pillarOrder = ["year", "month", "day"] as const;

type Pillars = Record<(typeof pillarOrder)[number], string>;

const transformedStemByElement = {
  木: { yang: "甲", yin: "乙" },
  火: { yang: "丙", yin: "丁" },
  土: { yang: "戊", yin: "己" },
  金: { yang: "庚", yin: "辛" },
  水: { yang: "壬", yin: "癸" },
} as const;

const yangStems = new Set(["甲", "丙", "戊", "庚", "壬"]);

export function calculateStemCombination(leftStem: string, rightStem: string) {
  const combination = stemCombinationTable.find(
    ({ stems }) => stems.includes(leftStem as never) && stems.includes(rightStem as never),
  );
  if (!combination) return null;
  return {
    stems: [leftStem, rightStem] as [string, string],
    transformsTo: combination.transformsTo,
    label: `${leftStem}${rightStem}干合`,
  };
}

export function calculateHeavenlyStemCombinations(pillars: Pillars): HeavenlyStemCombination[] {
  return pillarOrder.flatMap((leftPillar, leftIndex) =>
    pillarOrder.slice(leftIndex + 1).flatMap((rightPillar) => {
      const leftStem = pillars[leftPillar].at(0) ?? "";
      const rightStem = pillars[rightPillar].at(0) ?? "";
      const combination = calculateStemCombination(leftStem, rightStem);
      if (!combination) return [];
      return [{
        pillars: [leftPillar, rightPillar],
        pillarLabels: [pillarLabels[leftPillar], pillarLabels[rightPillar]],
        stems: [leftStem, rightStem],
        transformsTo: combination.transformsTo,
        label: `${leftStem}${rightStem}干合`,
      }];
    }),
  );
}

export function calculateHeavenlyStemTransformedPillars(
  pillars: Pillars,
  combinations = calculateHeavenlyStemCombinations(pillars),
): HeavenlyStemTransformedPillars | null {
  if (combinations.length === 0) return null;

  const transformed: HeavenlyStemTransformedPillars = { ...pillars };
  for (const combination of combinations) {
    for (const pillar of combination.pillars) {
      const originalStem = pillars[pillar].at(0) ?? "";
      const branch = pillars[pillar].at(1) ?? "";
      const polarity = yangStems.has(originalStem) ? "yang" : "yin";
      transformed[pillar] = `${transformedStemByElement[combination.transformsTo][polarity]}${branch}`;
    }
  }
  return transformed;
}
