import { atLocalHour, type IsoDate } from '@/shared/lib/date';

export const REMINDER_DAYS = [30, 7, 1] as const;
const REMINDER_HOUR = 10;

export type PlannedReminder = { daysBefore: number; at: Date };

/** Geçmişte kalan anları eler; hepsi bitişten önce, yerel saatle 10.00'da. */
export function planReminders(expiresOn: IsoDate, now: Date): PlannedReminder[] {
  return REMINDER_DAYS.map((daysBefore) => ({
    daysBefore,
    at: atLocalHour(expiresOn, REMINDER_HOUR, -daysBefore),
  })).filter(({ at }) => at > now);
}
