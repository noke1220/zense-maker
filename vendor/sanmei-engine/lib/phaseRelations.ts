import {
  breakPairs,
  clashPairs,
  directionalGroups,
  harmRelations,
  harmonyPairs,
  punishmentRelations,
  selfPunishmentBranches,
  threeHarmonyGroups,
} from "../data/phaseRelations";
import { earthlyBranches, heavenlyStems } from "./stars";
import type { PhaseHarmonyBureau, PhasePosition, PhaseRelationCategory, PhaseRelationName, PhaseRelations, TransitPhaseRelations } from "./types";
import { phaseRelationCategories, phaseRelationCategoryDisplay } from "../data/phaseRelationDisplay";

type PairTable = readonly (readonly [string, string])[];

export function getPhaseRelationDisplay(relation: PhaseRelationName) {
  const category: PhaseRelationCategory = isThreeHarmonyRelation(relation)
    ? "fusion"
    : phaseRelationCategories[relation as keyof typeof phaseRelationCategories];
  return { category, ...phaseRelationCategoryDisplay[category] };
}

function isThreeHarmonyRelation(relation: PhaseRelationName) {
  return /^(?:半会|大半会|三合会局|大三合会局)\(/.test(relation);
}

function harmonyRelation(name: "半会" | "大半会" | "三合会局" | "大三合会局", bureau: PhaseHarmonyBureau): PhaseRelationName {
  return `${name}(${bureau})`;
}

function isPair(a: string, b: string, pairs: PairTable) {
  return pairs.some(([left, right]) => (a === left && b === right) || (a === right && b === left));
}

function findNamedPairRelation<T extends string>(
  a: string,
  b: string,
  relations: readonly { pair: readonly [string, string]; relation: T }[],
) {
  return relations.find(({ pair }) => isPair(a, b, [pair]))?.relation;
}

function findThreeHarmonyGroup(branches: string[]) {
  if (new Set(branches).size !== branches.length) return undefined;
  return threeHarmonyGroups.find((group) => branches.every((branch) => group.branches.some((candidate) => candidate === branch)));
}

function kanshiIndex(kanshi: string) {
  for (let index = 0; index < 60; index += 1) {
    if (heavenlyStems[index % 10] + earthlyBranches[index % 12] === kanshi) return index;
  }
  throw new Error(`不正な干支です: ${kanshi}`);
}

export function calculatePhaseRelation(leftKanshi: string, rightKanshi: string): PhaseRelationName[] {
  const leftBranch = leftKanshi.at(1) ?? "";
  const rightBranch = rightKanshi.at(1) ?? "";
  const leftIndex = kanshiIndex(leftKanshi);
  const rightIndex = kanshiIndex(rightKanshi);
  const indexDifference = Math.abs(leftIndex - rightIndex);
  const relations: PhaseRelationName[] = [];
  const isClash = isPair(leftBranch, rightBranch, clashPairs);
  const harmonyGroup = findThreeHarmonyGroup([leftBranch, rightBranch]);

  if (leftKanshi === rightKanshi) relations.push("律音");
  if (isClash && indexDifference === 6) relations.push("天剋地冲");
  if (isClash && indexDifference === 30) relations.push("納音");
  if (harmonyGroup && (indexDifference === 20 || indexDifference === 40)) {
    relations.push(harmonyRelation("大半会", harmonyGroup.bureau));
  }
  const branchRelations = calculateBranchRelations(leftBranch, rightBranch);
  const normalizedBranchRelations = branchRelations.filter((relation) => {
    if (relation === "冲" && relations.some((item) => item === "天剋地冲" || item === "納音")) return false;
    if (relation.startsWith("半会(") && relations.some((item) => item.startsWith("大半会("))) return false;
    return true;
  });
  return [...relations, ...normalizedBranchRelations];
}

/** 十二支だけで決まる位相法。12×12の検証表でも使用する。 */
export function calculateBranchRelations(leftBranch: string, rightBranch: string): PhaseRelationName[] {
  if (!earthlyBranches.includes(leftBranch as (typeof earthlyBranches)[number])) throw new Error(`不正な地支です: ${leftBranch}`);
  if (!earthlyBranches.includes(rightBranch as (typeof earthlyBranches)[number])) throw new Error(`不正な地支です: ${rightBranch}`);
  const relations: PhaseRelationName[] = [];
  const isClash = isPair(leftBranch, rightBranch, clashPairs);
  const harmonyGroup = findThreeHarmonyGroup([leftBranch, rightBranch]);

  if (harmonyGroup) relations.push(harmonyRelation("半会", harmonyGroup.bureau));
  if (isPair(leftBranch, rightBranch, harmonyPairs)) relations.push("支合");
  if (isClash) relations.push("冲");

  if (leftBranch === rightBranch) {
    if (selfPunishmentBranches.includes(leftBranch as (typeof selfPunishmentBranches)[number])) relations.push("自刑");
    else relations.push("比和");
    return relations;
  }

  const harm = findNamedPairRelation(leftBranch, rightBranch, harmRelations);
  const punishment = findNamedPairRelation(leftBranch, rightBranch, punishmentRelations);
  if (harm) relations.push(harm);
  if (punishment) relations.push(punishment);
  if (isPair(leftBranch, rightBranch, breakPairs)) relations.push("破");
  return relations;
}

export function createBranchRelationMatrix() {
  return earthlyBranches.map((rowBranch) => ({
    branch: rowBranch,
    cells: earthlyBranches.map((columnBranch) => ({
      branch: columnBranch,
      relations: calculateBranchRelations(rowBranch, columnBranch),
    })),
  }));
}

export function calculatePhaseRelations(pillars: { year: string; month: string; day: string }): PhaseRelations {
  const positions: Record<PhasePosition, { pillar: "year" | "month" | "day"; kanshi: string; branch: string }> = {
    east: { pillar: "year", kanshi: pillars.year, branch: pillars.year.at(1) ?? "" },
    center: { pillar: "month", kanshi: pillars.month, branch: pillars.month.at(1) ?? "" },
    west: { pillar: "day", kanshi: pillars.day, branch: pillars.day.at(1) ?? "" },
  };
  const tripletBranches = [positions.east.branch, positions.center.branch, positions.west.branch];
  const hasDirectionalGroup = directionalGroups.some(
    (group) => group.every((branch) => tripletBranches.includes(branch)) && new Set(tripletBranches).size === 3,
  );
  const harmonyGroup = findThreeHarmonyGroup(tripletBranches);
  const hasSameStems = new Set(Object.values(positions).map(({ kanshi }) => kanshi.at(0))).size === 1;
  const threeHarmonyRelation = harmonyGroup
    ? harmonyRelation(hasSameStems ? "大三合会局" : "三合会局", harmonyGroup.bureau)
    : null;
  const pairs = [
    { between: ["east", "center"] as [PhasePosition, PhasePosition], relations: calculatePhaseRelation(positions.east.kanshi, positions.center.kanshi) },
    { between: ["center", "west"] as [PhasePosition, PhasePosition], relations: calculatePhaseRelation(positions.center.kanshi, positions.west.kanshi) },
    { between: ["east", "west"] as [PhasePosition, PhasePosition], relations: calculatePhaseRelation(positions.east.kanshi, positions.west.kanshi) },
  ].map((pair) => ({
    ...pair,
    relations: threeHarmonyRelation ? pair.relations.filter((relation) => !relation.startsWith("半会(") && !relation.startsWith("大半会(")) : pair.relations,
  }));

  return {
    positions,
    pairs,
    tripleRelations: [threeHarmonyRelation, hasDirectionalGroup ? "方三位" : null].filter((relation): relation is PhaseRelationName => relation !== null),
  };
}

export function calculateTransitPhaseRelations(
  transitKanshi: string,
  natalPillars: { year: string; month: string; day: string },
): TransitPhaseRelations {
  const pillarOrder = ["day", "month", "year"] as const;
  const pillarLabels = { day: "日柱", month: "月柱", year: "年柱" } as const;
  let byPillar = pillarOrder.map((pillar) => ({
    pillar,
    pillarLabel: pillarLabels[pillar],
    relations: calculatePhaseRelation(transitKanshi, natalPillars[pillar]),
  }));
  const transitBranch = transitKanshi.at(1) ?? "";
  const natalPairs = [["day", "month"], ["day", "year"], ["month", "year"]] as const;
  const hasDirectionalGroup = natalPairs.some(([left, right]) => {
    const branches = [transitBranch, natalPillars[left].at(1) ?? "", natalPillars[right].at(1) ?? ""];
    return new Set(branches).size === 3 && directionalGroups.some((group) => group.every((branch) => branches.includes(branch)));
  });
  const threeHarmonyRelations = natalPairs.flatMap(([left, right]) => {
    const group = findThreeHarmonyGroup([transitBranch, natalPillars[left].at(1) ?? "", natalPillars[right].at(1) ?? ""]);
    if (!group) return [];
    const stems = [transitKanshi, natalPillars[left], natalPillars[right]].map((kanshi) => kanshi.at(0));
    return [harmonyRelation(new Set(stems).size === 1 ? "大三合会局" : "三合会局", group.bureau)];
  });
  if (threeHarmonyRelations.length > 0) {
    byPillar = byPillar.map((item) => ({
      ...item,
      relations: item.relations.filter((relation) => !relation.startsWith("半会(") && !relation.startsWith("大半会(")),
    }));
  }
  const normalizedRelations = byPillar.flatMap((item) => item.relations);
  normalizedRelations.push(...threeHarmonyRelations);
  if (hasDirectionalGroup) normalizedRelations.push("方三位");
  return { byPillar, relations: [...new Set(normalizedRelations)] };
}
