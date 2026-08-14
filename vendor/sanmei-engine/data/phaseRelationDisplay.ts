import type { PhaseHarmonyRelationName, PhaseRelationCategory, PhaseRelationName } from "../lib/types";

/** 位相法を表示するすべての画面で使う既定の意味色。 */
export const phaseRelationCategoryDisplay = {
  fusion: {
    label: "融合条件",
    colorRole: "blue",
    textColor: "#2676a6",
    backgroundColor: "#eaf7ff",
  },
  separation: {
    label: "分離条件",
    colorRole: "red",
    textColor: "#bd4b45",
    backgroundColor: "#fff0ee",
  },
  neutral: {
    label: "比和",
    colorRole: "black",
    textColor: "#272727",
    backgroundColor: "#f1f1ef",
  },
} as const satisfies Record<PhaseRelationCategory, {
  label: string;
  colorRole: "blue" | "red" | "black";
  textColor: string;
  backgroundColor: string;
}>;

export const phaseRelationCategories: Record<Exclude<PhaseRelationName, PhaseHarmonyRelationName>, PhaseRelationCategory> = {
  律音: "fusion",
  支合: "fusion",
  方三位: "fusion",
  天剋地冲: "separation",
  納音: "separation",
  冲: "separation",
  北方害: "separation",
  南方害: "separation",
  東方害: "separation",
  中央害: "separation",
  西方害: "separation",
  天頂害: "separation",
  旺気刑: "separation",
  生貴刑: "separation",
  庫気刑: "separation",
  自刑: "separation",
  破: "separation",
  比和: "neutral",
};
