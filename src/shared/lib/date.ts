/** Takvim günleri 'YYYY-MM-DD' olarak saklanır; saat dilimi kayması yaşanmaz. */
export type IsoDate = string;

const pad = (n: number, len = 2) => String(n).padStart(len, '0');

function parts(date: IsoDate): [number, number, number] {
  const [y, m, d] = date.split('-').map(Number);
  return [y, m, d];
}

export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = parts(value);
  const utc = new Date(Date.UTC(y, m - 1, d));
  return utc.getUTCMonth() === m - 1 && utc.getUTCDate() === d;
}

export function todayIso(now = new Date()): IsoDate {
  return `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Ay ekler; hedef ay kısaysa ayın son gününe sabitler (31 Ocak + 1 ay = 28/29 Şubat). */
export function addMonths(date: IsoDate, months: number): IsoDate {
  const [y, m, d] = parts(date);
  const index = y * 12 + (m - 1) + months;
  const year = Math.floor(index / 12);
  const month = index % 12;
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return `${pad(year, 4)}-${pad(month + 1)}-${pad(Math.min(d, lastDay))}`;
}

export function daysBetween(from: IsoDate, to: IsoDate): number {
  const utc = (date: IsoDate) => {
    const [y, m, d] = parts(date);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((utc(to) - utc(from)) / 86_400_000);
}

/** Verilen günün, cihaz saatine göre belirli saatindeki anı. */
export function atLocalHour(date: IsoDate, hour: number, offsetDays = 0): Date {
  const [y, m, d] = parts(date);
  return new Date(y, m - 1, d + offsetDays, hour, 0, 0, 0);
}

export function formatDate(date: IsoDate): string {
  const [y, m, d] = parts(date);
  return `${pad(d)}.${pad(m)}.${y}`;
}
