import type { MainStar, SubordinateStar } from "./types";
import { hiddenStemTable, type HiddenStemBranch, type HiddenStemStage } from "../data/hiddenStems";
import { subordinateStarEnergy } from "../data/subordinateStars";
import { calculateTerminalStar } from "./terminalStar";
import { calculateMainStarRelations } from "./mainStarRelations";

export const heavenlyStems = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"] as const;
export const earthlyBranches = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"] as const;
type HeavenlyStem = (typeof heavenlyStems)[number];
type EarthlyBranch = (typeof earthlyBranches)[number];
type HiddenStemResult = {
  branch: HiddenStemBranch;
  selected: HeavenlyStem;
  stems: Array<{
    stage: HiddenStemStage;
    stem: HeavenlyStem;
    days: number | null;
    selected: boolean;
  }>;
};
const elements: Record<HeavenlyStem, number> = { 甲: 0, 乙: 0, 丙: 1, 丁: 1, 戊: 2, 己: 2, 庚: 3, 辛: 3, 壬: 4, 癸: 4 };
const same = ["貫索星", "鳳閣星", "禄存星", "車騎星", "龍高星"] as const;
const opposite = ["石門星", "調舒星", "司禄星", "牽牛星", "玉堂星"] as const;
const stemCombinationPartner: Record<HeavenlyStem, HeavenlyStem> = {
  甲: "己", 己: "甲",
  乙: "庚", 庚: "乙",
  丙: "辛", 辛: "丙",
  丁: "壬", 壬: "丁",
  戊: "癸", 癸: "戊",
};

const subordinateTable: readonly { star: SubordinateStar; branches: Record<HeavenlyStem, EarthlyBranch> }[] = [
  { star: "天報星", branches: { 甲: "酉", 乙: "申", 丙: "子", 丁: "亥", 戊: "子", 己: "亥", 庚: "卯", 辛: "寅", 壬: "午", 癸: "巳" } },
  { star: "天印星", branches: { 甲: "戌", 乙: "未", 丙: "丑", 丁: "戌", 戊: "丑", 己: "戌", 庚: "辰", 辛: "丑", 壬: "未", 癸: "辰" } },
  { star: "天貴星", branches: { 甲: "亥", 乙: "午", 丙: "寅", 丁: "酉", 戊: "寅", 己: "酉", 庚: "巳", 辛: "子", 壬: "申", 癸: "卯" } },
  { star: "天恍星", branches: { 甲: "子", 乙: "巳", 丙: "卯", 丁: "申", 戊: "卯", 己: "申", 庚: "午", 辛: "亥", 壬: "酉", 癸: "寅" } },
  { star: "天南星", branches: { 甲: "丑", 乙: "辰", 丙: "辰", 丁: "未", 戊: "辰", 己: "未", 庚: "未", 辛: "戌", 壬: "戌", 癸: "丑" } },
  { star: "天禄星", branches: { 甲: "寅", 乙: "卯", 丙: "巳", 丁: "午", 戊: "巳", 己: "午", 庚: "申", 辛: "酉", 壬: "亥", 癸: "子" } },
  { star: "天将星", branches: { 甲: "卯", 乙: "寅", 丙: "午", 丁: "巳", 戊: "午", 己: "巳", 庚: "酉", 辛: "申", 壬: "子", 癸: "亥" } },
  { star: "天堂星", branches: { 甲: "辰", 乙: "丑", 丙: "未", 丁: "辰", 戊: "未", 己: "辰", 庚: "戌", 辛: "未", 壬: "丑", 癸: "戌" } },
  { star: "天胡星", branches: { 甲: "巳", 乙: "子", 丙: "申", 丁: "卯", 戊: "申", 己: "卯", 庚: "亥", 辛: "午", 壬: "寅", 癸: "酉" } },
  { star: "天極星", branches: { 甲: "午", 乙: "亥", 丙: "酉", 丁: "寅", 戊: "酉", 己: "寅", 庚: "子", 辛: "巳", 壬: "卯", 癸: "申" } },
  { star: "天庫星", branches: { 甲: "未", 乙: "戌", 丙: "戌", 丁: "丑", 戊: "戌", 己: "丑", 庚: "丑", 辛: "辰", 壬: "辰", 癸: "未" } },
  { star: "天馳星", branches: { 甲: "申", 乙: "酉", 丙: "亥", 丁: "子", 戊: "亥", 己: "子", 庚: "寅", 辛: "卯", 壬: "巳", 癸: "午" } },
] as const;

const asStem = (value: string) => heavenlyStems.includes(value as HeavenlyStem) ? value as HeavenlyStem : (() => { throw new Error(`不正な天干です: ${value}`); })();
const asBranch = (value: string) => earthlyBranches.includes(value as EarthlyBranch) ? value as EarthlyBranch : (() => { throw new Error(`不正な地支です: ${value}`); })();

export function calculateMainStar(dayStemValue: string, targetStemValue: string): MainStar {
  const dayStem = asStem(dayStemValue);
  const targetStem = asStem(targetStemValue);
  const relation = (elements[targetStem] - elements[dayStem] + 5) % 5;
  return (heavenlyStems.indexOf(dayStem) % 2 === heavenlyStems.indexOf(targetStem) % 2 ? same : opposite)[relation];
}

export function calculateCompanionStar(dayStemValue: string, yearStemValue: string) {
  const dayStem = asStem(dayStemValue);
  const yearStem = asStem(yearStemValue);
  const sourceStem = stemCombinationPartner[yearStem];
  return { star: calculateMainStar(dayStem, sourceStem), sourceStem };
}

export function selectHiddenStem(branchValue: string, elapsedDays: number) {
  if (!Number.isInteger(elapsedDays) || elapsedDays < 0) throw new Error(`節入り日からの日数が不正です: ${elapsedDays}`);
  const entry = hiddenStemTable[asBranch(branchValue) as HiddenStemBranch];
  const initial = "initial" in entry ? entry.initial : null;
  const middle = "middle" in entry ? entry.middle : null;
  if (initial && elapsedDays <= initial.days) return initial.stem;
  const initialDays = initial?.days ?? 0;
  if (middle && elapsedDays <= initialDays + middle.days) return middle.stem;
  return entry.main.stem;
}

export function calculateHiddenStems(branchValue: string, elapsedDays: number): HiddenStemResult {
  const branch = asBranch(branchValue) as HiddenStemBranch;
  const entry = hiddenStemTable[branch];
  const selected = selectHiddenStem(branch, elapsedDays);
  const stages: HiddenStemStage[] = ["initial", "middle", "main"];
  const stems = stages.flatMap((stage) => {
    const item = entry[stage as keyof typeof entry];
    if (!item) return [];
    return [{
      stage,
      stem: item.stem,
      days: "days" in item && typeof item.days === "number" ? item.days : null,
      selected: item.stem === selected,
    }];
  });
  return { branch, selected, stems };
}

export function calculateSubordinateStar(dayStemValue: string, branchValue: string) {
  const dayStem = asStem(dayStemValue);
  const branch = asBranch(branchValue);
  const row = subordinateTable.find((entry) => entry.branches[dayStem] === branch);
  if (!row) throw new Error(`十二大従星を算出できません: ${dayStem}${branch}`);
  return row.star;
}

export function calculateStars(pillars: { year: string; month: string; day: string }, elapsedDays: number) {
  const dayStem = pillars.day.at(0) ?? "";
  const mainStarVessels = {
    north: pillars.year.at(0) ?? "",
    south: pillars.month.at(0) ?? "",
    east: selectHiddenStem(pillars.year.at(1) ?? "", elapsedDays),
    center: selectHiddenStem(pillars.month.at(1) ?? "", elapsedDays),
    west: selectHiddenStem(pillars.day.at(1) ?? "", elapsedDays),
  };
  const subordinateStars = {
    early: calculateSubordinateStar(dayStem, pillars.year.at(1) ?? ""),
    middle: calculateSubordinateStar(dayStem, pillars.month.at(1) ?? ""),
    late: calculateSubordinateStar(dayStem, pillars.day.at(1) ?? ""),
  };
  const mainStars = {
    north: calculateMainStar(dayStem, mainStarVessels.north),
    south: calculateMainStar(dayStem, mainStarVessels.south),
    east: calculateMainStar(dayStem, mainStarVessels.east),
    center: calculateMainStar(dayStem, mainStarVessels.center),
    west: calculateMainStar(dayStem, mainStarVessels.west),
  };
  return {
    companionStar: calculateCompanionStar(dayStem, pillars.year.at(0) ?? ""),
    mainStars,
    mainStarVessels,
    subordinateStars,
    subordinateStarEnergies: {
      early: subordinateStarEnergy[subordinateStars.early],
      middle: subordinateStarEnergy[subordinateStars.middle],
      late: subordinateStarEnergy[subordinateStars.late],
    },
    terminalStar: calculateTerminalStar(mainStars),
    mainStarRelations: calculateMainStarRelations(mainStars),
  };
}
