import { randomUUID } from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';

import type { NewWarranty, Warranty } from '../domain/warranty';

type Row = {
  id: string;
  name: string;
  store: string | null;
  purchased_on: string;
  months: number;
  expires_on: string;
  receipt_file: string | null;
  notes: string | null;
};

const toWarranty = (row: Row): Warranty => ({
  id: row.id,
  name: row.name,
  store: row.store,
  purchasedOn: row.purchased_on,
  months: row.months,
  expiresOn: row.expires_on,
  receiptFile: row.receipt_file,
  notes: row.notes,
});

export async function listWarranties(db: SQLiteDatabase): Promise<Warranty[]> {
  const rows = await db.getAllAsync<Row>('SELECT * FROM warranties ORDER BY expires_on, name');
  return rows.map(toWarranty);
}

export async function getWarranty(db: SQLiteDatabase, id: string): Promise<Warranty | null> {
  const row = await db.getFirstAsync<Row>('SELECT * FROM warranties WHERE id = ?', id);
  return row ? toWarranty(row) : null;
}

export async function countWarranties(db: SQLiteDatabase): Promise<number> {
  const row = await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM warranties');
  return row?.n ?? 0;
}

export async function insertWarranty(
  db: SQLiteDatabase,
  input: NewWarranty,
  receiptFile: string | null,
): Promise<Warranty> {
  const warranty: Warranty = { ...input, id: randomUUID(), receiptFile, notes: null };
  await db.runAsync(
    `INSERT INTO warranties (id, name, store, purchased_on, months, expires_on, receipt_file)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    warranty.id,
    warranty.name,
    warranty.store,
    warranty.purchasedOn,
    warranty.months,
    warranty.expiresOn,
    warranty.receiptFile,
  );
  return warranty;
}

export async function deleteWarranty(db: SQLiteDatabase, id: string): Promise<void> {
  await db.runAsync('DELETE FROM warranties WHERE id = ?', id);
}
