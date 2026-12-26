import { planReminders } from './plan';

test('30, 7 ve 1 gün önce saat 10.00 için planlar', () => {
  expect(planReminders('2027-03-01', new Date(2026, 11, 26))).toEqual([
    { daysBefore: 30, at: new Date(2027, 0, 30, 10) },
    { daysBefore: 7, at: new Date(2027, 1, 22, 10) },
    { daysBefore: 1, at: new Date(2027, 1, 28, 10) },
  ]);
});

test('geçmiş hatırlatıcıları kurmaz', () => {
  const plan = planReminders('2027-01-01', new Date(2026, 11, 26, 14));
  expect(plan.map((r) => r.daysBefore)).toEqual([1]);
  expect(planReminders('2026-01-01', new Date(2026, 11, 26))).toEqual([]);
});
