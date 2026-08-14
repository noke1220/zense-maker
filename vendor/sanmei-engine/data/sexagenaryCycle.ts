import { earthlyBranches, heavenlyStems } from "../lib/stars";

export type AbnormalKanshiType = "通常異常干支" | "暗合異常干支";
export type SangyoName =
  | "不族の業" | "祇王の業" | "不信の業" | "徳攻の業" | "参籠の業"
  | "倒柱の業" | "傷体の業" | "一人業の業" | "不子の業" | "倒異の業";

const usualAbnormalKanshi = new Set(["甲戌", "乙亥", "戊戌", "庚子", "辛亥", "丁巳"]);
const hiddenCombinationAbnormalKanshi = new Set(["辛巳", "壬午", "丙戌", "丁亥", "戊子", "癸巳", "己亥"]);

const sangyoByKanshi: Record<string, SangyoName> = {
  甲子: "不族の業", 甲辰: "不族の業",
  乙巳: "祇王の業", 乙酉: "祇王の業",
  丙辰: "不信の業", 丙戌: "不信の業",
  丁丑: "徳攻の業", 丁未: "徳攻の業",
  戊辰: "参籠の業", 戊戌: "参籠の業",
  己巳: "倒柱の業", 己酉: "倒柱の業",
  庚辰: "傷体の業", 庚戌: "傷体の業",
  辛丑: "一人業の業", 辛未: "一人業の業",
  壬辰: "不子の業", 壬子: "不子の業",
  癸酉: "倒異の業", 癸亥: "倒異の業",
};

/** 番号・宇宙盤角度・特殊干支属性をまとめた六十干支マスター。 */
export const sexagenaryCycle = Array.from({ length: 60 }, (_, index) => {
  const kanshi = heavenlyStems[index % 10] + earthlyBranches[index % 12];
  const abnormalType: AbnormalKanshiType | null = usualAbnormalKanshi.has(kanshi)
    ? "通常異常干支"
    : hiddenCombinationAbnormalKanshi.has(kanshi)
      ? "暗合異常干支"
      : null;
  return {
    number: index + 1,
    kanshi,
    angle: ((index + 1) * 6) % 360,
    isAbnormal: abnormalType !== null,
    abnormalType,
    sangyo: sangyoByKanshi[kanshi] ?? null,
  };
});

export function getSexagenaryCycleNumber(kanshi: string) {
  const item = sexagenaryCycle.find((candidate) => candidate.kanshi === kanshi);
  if (!item) throw new Error(`六十干支番号を取得できない干支です: ${kanshi}`);
  return item.number;
}

export function getKanshiTraits(kanshi: string) {
  const item = sexagenaryCycle.find((candidate) => candidate.kanshi === kanshi);
  if (!item) throw new Error(`特殊干支属性を取得できない干支です: ${kanshi}`);
  return {
    isAbnormal: item.isAbnormal,
    abnormalType: item.abnormalType,
    sangyo: item.sangyo,
  };
}
