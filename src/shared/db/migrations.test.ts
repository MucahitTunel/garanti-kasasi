import { DatabaseSync } from 'node:sqlite';

import { migrate, migrations } from './migrations';

/** Migration'ları cihaz yerine gerçek bir SQLite üzerinde çalıştırır. */
function testDb() {
  const raw = new DatabaseSync(':memory:');
  const api = {
    execAsync: async (sql: string) => raw.exec(sql),
    getFirstAsync: async (sql: string) => raw.prepare(sql).get() ?? null,
    withExclusiveTransactionAsync: async (task: (tx: unknown) => Promise<void>) => {
      raw.exec('BEGIN EXCLUSIVE');
      try {
        await task(api);
        raw.exec('COMMIT');
      } catch (error) {
        raw.exec('ROLLBACK');
        throw error;
      }
    },
  };
  const version = () => (raw.prepare('PRAGMA user_version').get() as any).user_version;
  return { raw, db: api as unknown as Parameters<typeof migrate>[0], version };
}

test('sürümler 1..n sıralı ve boşluksuz', () => {
  expect(migrations.map((m) => m.version)).toEqual(migrations.map((_, i) => i + 1));
});

test('boş veritabanını son sürüme taşır, ikinci çalıştırmada veri korunur', async () => {
  const { raw, db, version } = testDb();
  await migrate(db);
  raw.exec(
    "INSERT INTO warranties (id, name, purchased_on, months, expires_on) VALUES ('1','TV','2026-01-01',24,'2028-01-01')",
  );
  await migrate(db);
  expect(version()).toBe(migrations.length);
  expect(raw.prepare('SELECT count(*) AS n FROM warranties').get()).toEqual({ n: 1 });
});

test('hatalı migration geri alınır, sürüm ilerlemez', async () => {
  const { db, version } = testDb();
  const bad = { version: 1, up: 'CREATE TABLE a (id); CREATE TABLE a (id);' };
  await expect(migrate(db, [bad])).rejects.toThrow();
  expect(version()).toBe(0);
});
