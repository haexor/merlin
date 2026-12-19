/**
 * Calendar days as text `YYYY-MM-DD`, in the local time of the device. A day is a day on the calendar,
 * not 24 hours: a repetition "on the next day" is due after midnight. The logic never reads the clock;
 * the current day comes in as a parameter.
 */

const pad = (value: number): string => String(value).padStart(2, "0");

/** The local calendar day of a time in milliseconds. */
export function localDay(time: number): string {
  const date = new Date(time);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The day `count` days after `day` (before it for a negative count). */
export function addDays(day: string, count: number): string {
  const [year, month, date] = day.split("-").map(Number) as [number, number, number];
  const moved = new Date(Date.UTC(year, month - 1, date + count));
  return `${moved.getUTCFullYear()}-${pad(moved.getUTCMonth() + 1)}-${pad(moved.getUTCDate())}`;
}

/** How many days `to` is after `from`; negative when it is before. */
export function daysBetween(from: string, to: string): number {
  const parse = (day: string): number => {
    const [year, month, date] = day.split("-").map(Number) as [number, number, number];
    return Date.UTC(year, month - 1, date);
  };
  return Math.round((parse(to) - parse(from)) / 86_400_000);
}
