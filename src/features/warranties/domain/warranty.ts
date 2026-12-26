import { addMonths, daysBetween, isIsoDate, type IsoDate } from '@/shared/lib/date';

export type Warranty = {
  id: string;
  name: string;
  store: string | null;
  purchasedOn: IsoDate;
  months: number;
  expiresOn: IsoDate;
  /** Dosya ADI; tam yol değil. iOS güncellemede uygulama klasörünün yolunu değiştirir. */
  receiptFile: string | null;
  notes: string | null;
};

export type WarrantyDraft = { name: string; store: string; purchasedOn: string; months: string };
export type DraftErrors = Partial<Record<keyof WarrantyDraft, string>>;
export type NewWarranty = Pick<Warranty, 'name' | 'store' | 'purchasedOn' | 'months' | 'expiresOn'>;

export const FREE_WARRANTY_LIMIT = 10;
export const EXPIRING_SOON_DAYS = 30;

export type WarrantyStatus = { kind: 'active' | 'expiring' | 'expired'; daysLeft: number };

export function getStatus(expiresOn: IsoDate, today: IsoDate): WarrantyStatus {
  const daysLeft = daysBetween(today, expiresOn);
  if (daysLeft < 0) return { kind: 'expired', daysLeft };
  return { kind: daysLeft <= EXPIRING_SOON_DAYS ? 'expiring' : 'active', daysLeft };
}

export function canAddWarranty(count: number, isPro: boolean): boolean {
  return isPro || count < FREE_WARRANTY_LIMIT;
}

/** Form doldurulurken gösterilecek bitiş tarihi; tarih veya süre geçersizse null. */
export function previewExpiry(
  draft: Pick<WarrantyDraft, 'purchasedOn' | 'months'>,
): IsoDate | null {
  const parsed = parseDraft({ ...draft, name: '-', store: '' });
  return parsed.ok ? parsed.value.expiresOn : null;
}

export function parseDraft(
  draft: WarrantyDraft,
): { ok: true; value: NewWarranty } | { ok: false; errors: DraftErrors } {
  const errors: DraftErrors = {};
  const name = draft.name.trim();
  const months = Number(draft.months);

  if (!name) errors.name = 'Ürün adını yaz.';
  if (!isIsoDate(draft.purchasedOn)) errors.purchasedOn = 'Tarihi 2026-12-26 biçiminde yaz.';
  if (!Number.isInteger(months) || months < 1 || months > 600) {
    errors.months = '1 ile 600 arasında bir ay sayısı yaz.';
  }
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: {
      name,
      store: draft.store.trim() || null,
      purchasedOn: draft.purchasedOn,
      months,
      expiresOn: addMonths(draft.purchasedOn, months),
    },
  };
}
