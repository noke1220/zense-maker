export const clashPairs = [
  ["子", "午"], ["丑", "未"], ["寅", "申"], ["卯", "酉"], ["辰", "戌"], ["巳", "亥"],
] as const;

export const harmonyPairs = [
  ["子", "丑"], ["亥", "寅"], ["戌", "卯"], ["酉", "辰"], ["申", "巳"], ["未", "午"],
] as const;

export const harmRelations = [
  { pair: ["子", "未"], relation: "北方害" },
  { pair: ["丑", "午"], relation: "南方害" },
  { pair: ["寅", "巳"], relation: "東方害" },
  { pair: ["卯", "辰"], relation: "中央害" },
  { pair: ["申", "亥"], relation: "西方害" },
  { pair: ["酉", "戌"], relation: "天頂害" },
] as const;

export const punishmentRelations = [
  { pair: ["子", "卯"], relation: "旺気刑" },
  { pair: ["寅", "巳"], relation: "生貴刑" },
  { pair: ["巳", "申"], relation: "生貴刑" },
  { pair: ["申", "寅"], relation: "生貴刑" },
  { pair: ["丑", "戌"], relation: "庫気刑" },
  { pair: ["戌", "未"], relation: "庫気刑" },
  { pair: ["未", "丑"], relation: "庫気刑" },
] as const;

export const selfPunishmentBranches = ["午", "辰", "酉", "亥"] as const;

export const breakPairs = [
  ["子", "酉"], ["丑", "辰"], ["卯", "午"], ["未", "戌"],
] as const;

export const threeHarmonyGroups = [
  { branches: ["申", "子", "辰"], bureau: "水局" },
  { branches: ["亥", "卯", "未"], bureau: "木局" },
  { branches: ["寅", "午", "戌"], bureau: "火局" },
  { branches: ["巳", "酉", "丑"], bureau: "金局" },
] as const;

export const directionalGroups = [
  ["寅", "卯", "辰"], ["巳", "午", "未"], ["申", "酉", "戌"], ["亥", "子", "丑"],
] as const;
