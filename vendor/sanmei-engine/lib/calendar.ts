import { earthlyBranches, heavenlyStems } from "./stars";

const solarMonthTerms = [
  { name: "小寒", degree: 285, offset: 11 },
  { name: "立春", degree: 315, offset: 0 },
  { name: "啓蟄", degree: 345, offset: 1 },
  { name: "清明", degree: 15, offset: 2 },
  { name: "立夏", degree: 45, offset: 3 },
  { name: "芒種", degree: 75, offset: 4 },
  { name: "小暑", degree: 105, offset: 5 },
  { name: "立秋", degree: 135, offset: 6 },
  { name: "白露", degree: 165, offset: 7 },
  { name: "寒露", degree: 195, offset: 8 },
  { name: "立冬", degree: 225, offset: 9 },
  { name: "大雪", degree: 255, offset: 10 },
] as const;

const tenchusatsuPairs = ["戌亥", "申酉", "午未", "辰巳", "寅卯", "子丑"] as const;
const mod = (value: number, divisor: number) => ((value % divisor) + divisor) % divisor;

function validateBirthDate(birthDate: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate);
  if (!match) throw new Error("生年月日はYYYY-MM-DD形式で指定してください");

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1800) throw new Error("生年月日は1800年1月1日以降を指定してください");
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (month < 1 || month > 12 || day < 1 || day > days[month - 1]) {
    throw new Error(`存在しない生年月日です: ${birthDate}`);
  }
  return { year, month, day };
}

function sunLongitude(julianDay: number) {
  const t = (julianDay - 2451545) / 36525;
  const radians = Math.PI / 180;
  const meanLongitude = mod(280.46646 + t * (36000.76983 + 0.0003032 * t), 360);
  const meanAnomaly = mod(357.52911 + t * (35999.05029 - 0.0001537 * t), 360);
  const equation =
    (1.914602 - t * (0.004817 + 0.000014 * t)) * Math.sin(meanAnomaly * radians) +
    (0.019993 - 0.000101 * t) * Math.sin(2 * meanAnomaly * radians) +
    0.000289 * Math.sin(3 * meanAnomaly * radians);
  const omega = 125.04 - 1934.136 * t;
  return mod(meanLongitude + equation - 0.00569 - 0.00478 * Math.sin(omega * radians), 360);
}

function solarTermInstant(year: number, degree: number) {
  const januaryFirst = Date.UTC(year, 0, 1) / 86400000 + 2440587.5;
  let julianDay = januaryFirst + (mod(degree - sunLongitude(januaryFirst), 360) / 360) * 365.2422;
  for (let iteration = 0; iteration < 5; iteration += 1) {
    julianDay += (mod(degree - sunLongitude(julianDay) + 180, 360) - 180) / 0.98564736;
  }
  return new Date((julianDay - 2440587.5) * 86400000);
}

function formatJstDate(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date).reduce<Record<string, string>>((result, part) => {
    result[part.type] = part.value;
    return result;
  }, {});
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function epochDay(year: number, month: number, day: number) {
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  return Math.floor(date.getTime() / 86400000);
}

export function calculateFortuneStart(
  birthDate: string,
  direction: "forward" | "reverse",
) {
  const birth = validateBirthDate(birthDate);
  const termDates = [birth.year - 1, birth.year, birth.year + 1]
    .flatMap((year) => solarMonthTerms.map((term) => ({
      name: term.name,
      date: formatJstDate(solarTermInstant(year, term.degree)),
    })))
    .sort((left, right) => left.date.localeCompare(right.date));
  const term = direction === "forward"
    ? termDates.find((candidate) => candidate.date > birthDate)
    : termDates.filter((candidate) => candidate.date <= birthDate).at(-1);
  if (!term) throw new Error("立運の節入り日を算出できません");
  const termParts = term.date.split("-").map(Number) as [number, number, number];
  const birthEpoch = epochDay(birth.year, birth.month, birth.day);
  const distanceDays = Math.abs(epochDay(...termParts) - birthEpoch);

  return {
    age: Math.min(10, Math.round(distanceDays / 3)),
    distanceDays,
    term: term.name,
    termDate: term.date,
  };
}

export function calculatePillarDetails(birthDate: string) {
  const birth = validateBirthDate(birthDate);
  const terms = solarMonthTerms.map((term) => ({
    ...term,
    date: formatJstDate(solarTermInstant(birth.year, term.degree)),
  }));
  const solarYear = birthDate >= terms[1].date ? birth.year : birth.year - 1;
  let activeTerm = terms.filter((term) => birthDate >= term.date).at(-1);
  if (!activeTerm) {
    const previous = solarMonthTerms.at(-1)!;
    activeTerm = { ...previous, date: formatJstDate(solarTermInstant(birth.year - 1, previous.degree)) };
  }

  const yearStemIndex = mod(solarYear - 4, 10);
  const yearBranchIndex = mod(solarYear - 4, 12);
  const tigerMonthStem = [2, 4, 6, 8, 0][yearStemIndex % 5];
  const monthStemIndex = mod(tigerMonthStem + activeTerm.offset, 10);
  const monthBranchIndex = mod(2 + activeTerm.offset, 12);
  const birthInstant = new Date(`${birthDate}T12:00:00+09:00`);
  const julianDay = Math.floor(birthInstant.getTime() / 86400000) + 2440588;
  const dayCycleIndex = mod(julianDay + 49, 60);
  const dayFromMonthTerm = epochDay(birth.year, birth.month, birth.day) -
    epochDay(...(activeTerm.date.split("-").map(Number) as [number, number, number]));

  return {
    pillars: {
      year: heavenlyStems[yearStemIndex] + earthlyBranches[yearBranchIndex],
      month: heavenlyStems[monthStemIndex] + earthlyBranches[monthBranchIndex],
      day: heavenlyStems[dayCycleIndex % 10] + earthlyBranches[dayCycleIndex % 12],
    },
    tenchusatsu: `${tenchusatsuPairs[Math.floor(dayCycleIndex / 10)]}天中殺`,
    dayFromMonthTerm,
  };
}
