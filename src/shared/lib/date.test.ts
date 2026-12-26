import { addMonths, atLocalHour, daysBetween, formatDate, isIsoDate, todayIso } from './date';

test.each([
  ['2026-01-31', 1, '2026-02-28'],
  ['2028-01-31', 1, '2028-02-29'],
  ['2026-12-26', 24, '2028-12-26'],
  ['2026-11-15', 1, '2026-12-15'],
  ['2026-12-01', 1, '2027-01-01'],
])('addMonths(%s, %i) = %s', (from, months, expected) => {
  expect(addMonths(from, months)).toBe(expected);
});

test('daysBetween gün farkını işaretli verir', () => {
  expect(daysBetween('2026-12-26', '2027-01-01')).toBe(6);
  expect(daysBetween('2026-12-26', '2026-12-25')).toBe(-1);
});

test.each([
  ['2026-02-28', true],
  ['2026-02-30', false],
  ['26.12.2026', false],
  ['', false],
])('isIsoDate(%s) = %s', (value, expected) => expect(isIsoDate(value)).toBe(expected));

test('yerel saat ve biçim', () => {
  expect(todayIso(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  expect(atLocalHour('2027-01-01', 10, -7)).toEqual(new Date(2026, 11, 25, 10));
  expect(formatDate('2026-01-05')).toBe('05.01.2026');
});
