export type Weekday = number;

const WEEKDAY_NAMES = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
];

export function parseWeekday(value: string): Weekday | null {
  const key = value.trim().toLowerCase();
  if (key.length === 0) {
    return null;
  }
  for (let index = 0; index < WEEKDAY_NAMES.length; index += 1) {
    const name = WEEKDAY_NAMES[index];
    if (key === name || key === name.slice(0, 3)) {
      return index;
    }
  }
  return null;
}

export function parseIsoDate(text: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1000 || year > 9999 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

function pad(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

export function formatIsoDate(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

function addUtcDays(date: Date, days: number): Date {
  const copy = new Date(date.getTime());
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy;
}

export function nextWeekday(date: Date, weekday: Weekday): Date {
  if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6) {
    throw new RangeError('weekday must be an integer from 0 to 6');
  }
  let cursor = addUtcDays(date, 1);
  while (cursor.getUTCDay() !== weekday) {
    cursor = addUtcDays(cursor, 1);
  }
  return cursor;
}