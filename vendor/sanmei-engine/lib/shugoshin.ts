import { shugoshinBranchOrder, shugoshinTable } from "../data/shugoshin";
import { earthlyBranches, heavenlyStems } from "./stars";
import type { Shugoshin } from "./types";

export function calculateShugoshin(dayStem: string, monthBranch: string): Shugoshin {
  if (!heavenlyStems.includes(dayStem as (typeof heavenlyStems)[number])) {
    throw new Error(`守護神法の日干が不正です: ${dayStem}`);
  }
  if (!earthlyBranches.includes(monthBranch as (typeof earthlyBranches)[number])) {
    throw new Error(`守護神法の月支が不正です: ${monthBranch}`);
  }

  const stem = dayStem as keyof typeof shugoshinTable;
  const branchIndex = shugoshinBranchOrder.indexOf(monthBranch as (typeof shugoshinBranchOrder)[number]);
  const [guardians, inimicalGods, notes = []] = shugoshinTable[stem][branchIndex];

  return {
    dayStem,
    monthBranch,
    guardians: guardians.map((value, index) => ({ rank: index + 1, value })),
    inimicalGods: [...inimicalGods],
    notes: [...notes],
  };
}

export function createShugoshinMatrix(): Shugoshin[] {
  return heavenlyStems.flatMap((stem) => shugoshinBranchOrder.map((branch) => calculateShugoshin(stem, branch)));
}
