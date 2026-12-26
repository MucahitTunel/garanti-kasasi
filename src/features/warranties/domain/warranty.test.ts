import {
  canAddWarranty,
  FREE_WARRANTY_LIMIT,
  getStatus,
  parseDraft,
  previewExpiry,
} from './warranty';

const valid = { name: ' Kulaklık ', store: ' ', purchasedOn: '2026-12-26', months: '24' };

test.each([
  ['2026-12-25', 'expired', -1],
  ['2026-12-26', 'expiring', 0],
  ['2027-01-25', 'expiring', 30],
  ['2027-01-26', 'active', 31],
] as const)('%s bitiş tarihi -> %s', (expiresOn, kind, daysLeft) => {
  expect(getStatus(expiresOn, '2026-12-26')).toEqual({ kind, daysLeft });
});

test('taslağı temizler ve bitiş tarihini hesaplar', () => {
  expect(parseDraft(valid)).toEqual({
    ok: true,
    value: {
      name: 'Kulaklık',
      store: null,
      purchasedOn: '2026-12-26',
      months: 24,
      expiresOn: '2028-12-26',
    },
  });
});

test('hatalı alanların hepsini birlikte bildirir', () => {
  const result = parseDraft({ name: '', store: '', purchasedOn: '26/12/2026', months: '1.5' });
  expect(result.ok).toBe(false);
  if (!result.ok) expect(Object.keys(result.errors)).toEqual(['name', 'purchasedOn', 'months']);
});

test('ücretsiz sınır yalnızca Pro olmayan kullanıcıya uygulanır', () => {
  expect(canAddWarranty(FREE_WARRANTY_LIMIT - 1, false)).toBe(true);
  expect(canAddWarranty(FREE_WARRANTY_LIMIT, false)).toBe(false);
  expect(canAddWarranty(FREE_WARRANTY_LIMIT, true)).toBe(true);
});

test('bitiş tarihini ürün adı yazılmadan da hesaplar', () => {
  expect(previewExpiry({ purchasedOn: '2026-12-26', months: '24' })).toBe('2028-12-26');
});

test.each([
  ['26/12/2026', '24'],
  ['2026-12-26', ''],
])('tarih %s, süre "%s" iken bitiş tarihi yoktur', (purchasedOn, months) => {
  expect(previewExpiry({ purchasedOn, months })).toBeNull();
});
