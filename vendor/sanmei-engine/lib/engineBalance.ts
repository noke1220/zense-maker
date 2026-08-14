import type { EngineBalance } from "./types";

const appropriateExhaustRanges = [
  { maxEngineSize: 100, min: 1, max: 2 },
  { maxEngineSize: 150, min: 3, max: 4 },
  { maxEngineSize: 200, min: 5, max: 6 },
  { maxEngineSize: 250, min: 7, max: 8 },
  { maxEngineSize: 300, min: 9, max: 10 },
  { maxEngineSize: Number.POSITIVE_INFINITY, min: 11, max: 12 },
] as const;

export function calculateEngineBalance(
  engineSize: number,
  energies: { early: number; middle: number; late: number },
): EngineBalance {
  if (!Number.isFinite(engineSize) || engineSize < 0) throw new Error(`エンジンサイズが不正です: ${engineSize}`);
  const values = [energies.early, energies.middle, energies.late];
  if (values.some((value) => !Number.isFinite(value) || value < 1 || value > 12)) {
    throw new Error("排気口サイズに使用する十二大従星エネルギーが不正です");
  }

  const total = values.reduce((sum, value) => sum + value, 0);
  const rawSize = total / 3;
  const range = appropriateExhaustRanges.find((item) => engineSize <= item.maxEngineSize)!;
  const classification = rawSize < range.min ? "energy" : rawSize > range.max ? "exhaust" : "standard";
  const classificationLabels = {
    standard: "標準サイズ",
    exhaust: "排出型",
    energy: "エネルギー型",
  } as const;

  return {
    engineSize,
    exhaustPort: {
      energies,
      total,
      size: Math.round(rawSize * 10) / 10,
    },
    appropriateRange: { min: range.min, max: range.max, label: `${range.min}〜${range.max}` },
    classification,
    classificationLabel: classificationLabels[classification],
  };
}
