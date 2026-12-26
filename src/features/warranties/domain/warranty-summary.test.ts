import { summarize } from './warranty-summary';

const today = '2026-12-26';

test('kayıtları durumlarına göre sayar', () => {
  const items = ['2028-01-01', '2027-06-01', '2026-12-30', '2026-01-01'].map((expiresOn) => ({
    expiresOn,
  }));
  expect(summarize(items, today)).toEqual({ active: 2, expiring: 1, expired: 1 });
});

test('kayıt yoksa bütün sayılar sıfırdır', () => {
  expect(summarize([], today)).toEqual({ active: 0, expiring: 0, expired: 0 });
});
