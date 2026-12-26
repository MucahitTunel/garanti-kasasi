const { decide } = require('./review-verdict');

const run = (...severities) =>
  decide(
    JSON.stringify({
      summary: 'Özet',
      findings: severities.map((s) => ({ severity: s, message: s })),
    }),
  );

test('kritik bulgu reddeder', () => {
  expect(run('warning', 'critical').approved).toBe(false);
});

test('uyarı ve öneriler onayı engellemez ama raporda görünür', () => {
  const { approved, body } = run('warning', 'suggestion');
  expect(approved).toBe(true);
  expect(body).toContain('Uyarı');
});

test('bulgu yoksa onaylar', () => expect(run().approved).toBe(true));

test.each(['', 'null', '{}', 'bozuk', '{"findings":[{"severity":"blocker"}]}'])(
  'geçersiz çıktı (%s) reddedilir',
  (raw) => expect(decide(raw).approved).toBe(false),
);
