import type { EnergyElement, MainStar } from "../lib/types";

export const mainStarElements: Record<MainStar, EnergyElement> = {
  貫索星: "wood", 石門星: "wood",
  鳳閣星: "fire", 調舒星: "fire",
  禄存星: "earth", 司禄星: "earth",
  車騎星: "metal", 牽牛星: "metal",
  龍高星: "water", 玉堂星: "water",
};

export const energyElementLabels: Record<EnergyElement, string> = {
  wood: "木性", fire: "火性", earth: "土性", metal: "金性", water: "水性",
};
