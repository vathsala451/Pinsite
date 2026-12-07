import type { RegularOpeningHours } from "../places/types.ts";

export interface GroupedHoursRow {
  days: string;
  hours: string;
}

export function computeOpenNow(
  openingHours?: RegularOpeningHours,
  now: Date = new Date()
): boolean | null {
  if (!openingHours) return null;

  const periods = openingHours.periods;
  if (!Array.isArray(periods) || periods.length === 0) {
    return typeof openingHours.openNow === "boolean"
      ? openingHours.openNow
      : null;
  }

  // Google Places represents 24/7 as a single period with open {day: 0, hour: 0, minute: 0} and no close
  if (
    periods.length === 1 &&
    periods[0]?.open &&
    periods[0].open.hour === 0 &&
    periods[0].open.minute === 0 &&
    !periods[0].close
  ) {
    return true;
  }

  const currentDay = now.getDay(); // 0 = Sunday .. 6 = Saturday
  const currentMin =
    currentDay * 1440 + now.getHours() * 60 + now.getMinutes();
  const WEEK_MINUTES = 7 * 1440;

  for (const period of periods) {
    if (!period.open) continue;
    const start =
      period.open.day * 1440 + period.open.hour * 60 + period.open.minute;

    if (!period.close) {
      return true;
    }

    let end =
      period.close.day * 1440 + period.close.hour * 60 + period.close.minute;
    if (end <= start) {
      end += WEEK_MINUTES;
    }

    if (
      (currentMin >= start && currentMin < end) ||
      (currentMin + WEEK_MINUTES >= start && currentMin + WEEK_MINUTES < end)
    ) {
      return true;
    }
  }

  return false;
}

export function groupOpeningHours(
  openingHours?: RegularOpeningHours
): GroupedHoursRow[] {
  const descriptions = openingHours?.weekdayDescriptions;
  if (!Array.isArray(descriptions) || descriptions.length === 0) {
    return [];
  }

  const parsed = descriptions
    .map((line) => {
      const colonIdx = line.indexOf(":");
      if (colonIdx === -1) return null;
      return {
        day: line.slice(0, colonIdx).trim(),
        hours: line.slice(colonIdx + 1).trim(),
      };
    })
    .filter((item): item is { day: string; hours: string } => item !== null);

  if (parsed.length === 0) return [];

  const groups: Array<{ startDay: string; endDay: string; hours: string }> = [];

  for (const item of parsed) {
    const last = groups[groups.length - 1];
    if (last && last.hours === item.hours) {
      last.endDay = item.day;
    } else {
      groups.push({
        startDay: item.day,
        endDay: item.day,
        hours: item.hours,
      });
    }
  }

  return groups.map((g) => ({
    days: g.startDay === g.endDay ? g.startDay : `${g.startDay} – ${g.endDay}`,
    hours: g.hours,
  }));
}
