import { subordinateStarEnergy } from "../data/subordinateStars";
import { calculateSubordinateStar } from "./stars";
import type { RealitySubordinateStars } from "./types";

type Pillars = { year: string; month: string; day: string };
type HiddenStems = Record<"year" | "month" | "day", { selected: string }>;

const positionMeta = {
  center: { pillar: "month", label: "中央" },
  east: { pillar: "year", label: "東" },
  west: { pillar: "day", label: "西" },
} as const;

export function calculateRealitySubordinateStars(pillars: Pillars, hiddenStems: HiddenStems): RealitySubordinateStars {
  const monthBranch = pillars.month.at(1) ?? "";
  const entries = Object.entries(positionMeta).map(([position, meta]) => {
    const stem = hiddenStems[meta.pillar].selected;
    const star = calculateSubordinateStar(stem, monthBranch);
    return {
      position: position as keyof typeof positionMeta,
      positionLabel: meta.label,
      sourcePillar: meta.pillar,
      sourceStem: stem,
      monthBranch,
      star,
      energy: subordinateStarEnergy[star],
    };
  });

  return {
    monthBranch,
    positions: {
      center: entries.find((entry) => entry.position === "center")!,
      east: entries.find((entry) => entry.position === "east")!,
      west: entries.find((entry) => entry.position === "west")!,
    },
  };
}
