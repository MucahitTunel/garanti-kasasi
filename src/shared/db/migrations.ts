import type { SQLiteDatabase } from 'expo-sqlite';

export type Migration = { version: number; up: string };

/**
 * SADECE SONA EKLE. Yayınlanmış bir migration düzenlenmez veya silinmez.
 * OTA güncellemesi geri alınabilir ama kullanıcının veritabanı geri alınamaz:
 * değişiklikler bir önceki JS sürümüyle de çalışmalı (sütun ekle, silme/yeniden adlandırma).
 */
export const migrations: Migration[] = [
  {
    version: 1,
    up: `
      CREATE TABLE warranties (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        store TEXT,
        purchased_on TEXT NOT NULL,
        months INTEGER NOT NULL CHECK (months > 0),
        expires_on TEXT NOT NULL,
        receipt_file TEXT,
        notes TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX idx_warranties_expires_on ON warranties (expires_on);
      CREATE TABLE settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
    `,
  },
];

type MigrationDb = Pick<
  SQLiteDatabase,
  'getFirstAsync' | 'execAsync' | 'withExclusiveTransactionAsync'
>;

export async function migrate(db: MigrationDb, list: Migration[] = migrations): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;

  for (const migration of list) {
    if (migration.version <= current) continue;
    // Şema ve sürüm aynı işlemde yazılır: yarım kalan migration geri alınır.
    await db.withExclusiveTransactionAsync(async (tx) => {
      await tx.execAsync(migration.up);
      await tx.execAsync(`PRAGMA user_version = ${migration.version}`);
    });
  }
}
