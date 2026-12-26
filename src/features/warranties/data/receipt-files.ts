import { randomUUID } from 'expo-crypto';
import { Directory, File, Paths } from 'expo-file-system';

const receiptsDir = () => new Directory(Paths.document, 'receipts');

/** Seçilen fotoğrafı geçici klasörden kalıcı klasöre kopyalar, dosya adını döndürür. */
export async function saveReceipt(sourceUri: string): Promise<string> {
  const dir = receiptsDir();
  dir.create({ intermediates: true, idempotent: true });
  const source = new File(sourceUri);
  const fileName = `${randomUUID()}${source.extension || '.jpg'}`;
  await source.copy(new File(dir, fileName));
  return fileName;
}

export function receiptUri(fileName: string): string {
  return new File(receiptsDir(), fileName).uri;
}

export function deleteReceipt(fileName: string): void {
  const file = new File(receiptsDir(), fileName);
  if (file.exists) file.delete();
}
