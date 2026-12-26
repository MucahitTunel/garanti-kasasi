import type { SQLiteDatabase } from 'expo-sqlite';

import { cancelReminders, scheduleReminders } from '@/features/reminders';

import type { NewWarranty, Warranty } from '../domain/warranty';
import { deleteReceipt, saveReceipt } from './receipt-files';
import { deleteWarranty, insertWarranty } from './warranty-repository';

/** Kayıt esastır; bildirim kurulamazsa kayıt yine başarılı sayılır. */
export async function createWarranty(
  db: SQLiteDatabase,
  input: NewWarranty,
  photoUri: string | null,
): Promise<Warranty> {
  const receiptFile = photoUri ? await saveReceipt(photoUri) : null;
  let warranty: Warranty;
  try {
    warranty = await insertWarranty(db, input, receiptFile);
  } catch (error) {
    if (receiptFile) deleteReceipt(receiptFile);
    throw error;
  }
  await scheduleReminders(warranty).catch((e) => console.warn('Hatırlatıcı kurulamadı', e));
  return warranty;
}

export async function removeWarranty(db: SQLiteDatabase, warranty: Warranty): Promise<void> {
  await deleteWarranty(db, warranty.id);
  await cancelReminders(warranty.id).catch((e) => console.warn('Hatırlatıcı silinemedi', e));
  if (warranty.receiptFile) deleteReceipt(warranty.receiptFile);
}
