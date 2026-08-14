const millisecondsPerDay = 24 * 60 * 60 * 1000;

function isoDateToUtc(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}

export function localIsoDate(date = new Date()) {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function randomDateBetween(startDate: string, endDate: string, randomValue = Math.random()) {
  const start = isoDateToUtc(startDate);
  const end = isoDateToUtc(endDate);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start > end) throw new Error("ランダム日付の範囲が不正です");
  const dayCount = Math.floor((end - start) / millisecondsPerDay) + 1;
  const offset = Math.min(dayCount - 1, Math.floor(Math.max(0, randomValue) * dayCount));
  return new Date(start + offset * millisecondsPerDay).toISOString().slice(0, 10);
}
