import { sexagenaryCycle } from "../data/sexagenaryCycle";
import type { CosmicChart, CosmicPoint } from "./types";

const orbitRadius = 0.4;
const stableCoordinate = (value: number) => Number(value.toFixed(10));

function pointFor(pillar: CosmicPoint["pillar"], kanshi: string): CosmicPoint {
  const cyclePoint = sexagenaryCycle.find((point) => point.kanshi === kanshi);
  if (!cyclePoint) throw new Error(`宇宙盤に配置できない干支です: ${kanshi}`);
  const radians = (cyclePoint.angle - 90) * Math.PI / 180;
  return {
    pillar,
    kanshi,
    number: cyclePoint.number,
    angle: cyclePoint.angle,
    // 三角関数の最下位桁は実行環境で差が出るため、JSONに載せる前に固定する。
    x: stableCoordinate(0.5 + orbitRadius * Math.cos(radians)),
    y: stableCoordinate(0.5 + orbitRadius * Math.sin(radians)),
  };
}

export function calculateCosmicChart(pillars: { year: string; month: string; day: string }): CosmicChart {
  const points = [
    pointFor("year", pillars.year),
    pointFor("month", pillars.month),
    pointFor("day", pillars.day),
  ];
  return {
    cycle: sexagenaryCycle.map((point) => ({ ...point })),
    points,
  };
}
