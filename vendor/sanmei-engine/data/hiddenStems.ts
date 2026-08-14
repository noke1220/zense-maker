/** 二十八元表。日数は節入り日を0日目とする高尾式。 */
export const hiddenStemTable = {
  子: { main: { stem: "癸" } },
  丑: { initial: { stem: "癸", days: 9 }, middle: { stem: "辛", days: 3 }, main: { stem: "己" } },
  寅: { initial: { stem: "戊", days: 7 }, middle: { stem: "丙", days: 7 }, main: { stem: "甲" } },
  卯: { main: { stem: "乙" } },
  辰: { initial: { stem: "乙", days: 9 }, middle: { stem: "癸", days: 3 }, main: { stem: "戊" } },
  巳: { initial: { stem: "戊", days: 5 }, middle: { stem: "庚", days: 9 }, main: { stem: "丙" } },
  午: { middle: { stem: "己", days: 19 }, main: { stem: "丁" } },
  未: { initial: { stem: "丁", days: 9 }, middle: { stem: "乙", days: 3 }, main: { stem: "己" } },
  申: { initial: { stem: "戊", days: 10 }, middle: { stem: "壬", days: 3 }, main: { stem: "庚" } },
  酉: { main: { stem: "辛" } },
  戌: { initial: { stem: "辛", days: 9 }, middle: { stem: "丁", days: 3 }, main: { stem: "戊" } },
  亥: { middle: { stem: "甲", days: 12 }, main: { stem: "壬" } },
} as const;

export type HiddenStemBranch = keyof typeof hiddenStemTable;
export type HiddenStemStage = "initial" | "middle" | "main";
