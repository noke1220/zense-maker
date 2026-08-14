import { numerologyElements, numerologyEnergyTable } from "../data/numerology";
import { calculateMainStar, earthlyBranches, heavenlyStems } from "./stars";
import type { Numerology, SanmeiResult } from "./types";

type Pillar = "year" | "month" | "day";
type Stem = (typeof heavenlyStems)[number];
type Branch = (typeof earthlyBranches)[number];
type HiddenStems = SanmeiResult["yin"]["hiddenStems"];

const asStem = (value: string) => heavenlyStems.includes(value as Stem)
  ? value as Stem
  : (() => { throw new Error(`数理法で扱えない天干です: ${value}`); })();
const asBranch = (value: string) => earthlyBranches.includes(value as Branch)
  ? value as Branch
  : (() => { throw new Error(`数理法で扱えない地支です: ${value}`); })();

export function calculateNumerology(
  pillars: { year: string; month: string; day: string },
  hiddenStems: HiddenStems,
): Numerology {
  const dayStem = asStem(pillars.day.at(0) ?? "");
  const pillarOrder: Pillar[] = ["year", "month", "day"];
  const branches = pillarOrder.map((pillar) => ({
    pillar,
    branch: asBranch(pillars[pillar].at(1) ?? ""),
  }));
  const stems: Numerology["stems"] = [
    ...pillarOrder.map((pillar) => ({
      source: "heavenly" as const,
      pillar,
      stem: asStem(pillars[pillar].at(0) ?? ""),
    })),
    ...pillarOrder.flatMap((pillar) => hiddenStems[pillar].stems.map((item) => ({
      source: "hidden" as const,
      pillar,
      stage: item.stage,
      stem: asStem(item.stem),
    }))),
  ];

  const rows = heavenlyStems.map((stem) => {
    const branchScores = branches.map(({ pillar, branch }) => ({
      pillar,
      branch,
      score: numerologyEnergyTable[stem][branch],
    }));
    const subtotal = branchScores.reduce((sum, item) => sum + item.score, 0);
    const count = stems.filter((item) => item.stem === stem).length;
    return { stem, mainStar: calculateMainStar(dayStem, stem), branchScores, subtotal, count, total: subtotal * count };
  });

  const elementTotals = Object.fromEntries(
    Object.entries(numerologyElements).map(([element, definition]) => [
      element,
      rows.filter((row) => (definition.stems as readonly string[]).includes(row.stem))
        .reduce((sum, row) => sum + row.total, 0),
    ]),
  ) as Numerology["elementTotals"];

  return {
    branches,
    stems,
    rows,
    elementTotals,
    total: rows.reduce((sum, row) => sum + row.total, 0),
  };
}
