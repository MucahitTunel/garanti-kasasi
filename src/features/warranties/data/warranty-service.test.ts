import { cancelReminders, scheduleReminders } from '@/features/reminders';

import { deleteReceipt, saveReceipt } from './receipt-files';
import { deleteWarranty, insertWarranty } from './warranty-repository';
import { createWarranty, removeWarranty } from './warranty-service';

jest.mock('@/features/reminders', () => ({
  scheduleReminders: jest.fn(),
  cancelReminders: jest.fn(),
}));
jest.mock('./receipt-files', () => ({ saveReceipt: jest.fn(), deleteReceipt: jest.fn() }));
jest.mock('./warranty-repository', () => ({
  insertWarranty: jest.fn(),
  deleteWarranty: jest.fn(),
}));

const db = {} as never;
const input = {
  name: 'TV',
  store: null,
  purchasedOn: '2026-01-01',
  months: 24,
  expiresOn: '2028-01-01',
};
const saved = { ...input, id: 'w1', receiptFile: 'fis.jpg', notes: null };

beforeEach(() => {
  jest.resetAllMocks();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.mocked(saveReceipt).mockResolvedValue('fis.jpg');
  jest.mocked(cancelReminders).mockResolvedValue();
});

test('veritabanı hatasında kopyalanan fişi geride bırakmaz', async () => {
  jest.mocked(insertWarranty).mockRejectedValue(new Error('disk'));
  await expect(createWarranty(db, input, 'file:///foto.jpg')).rejects.toThrow('disk');
  expect(deleteReceipt).toHaveBeenCalledWith('fis.jpg');
});

test('bildirim izni yoksa kayıt yine oluşur', async () => {
  jest.mocked(insertWarranty).mockResolvedValue(saved);
  jest.mocked(scheduleReminders).mockRejectedValue(new Error('izin yok'));
  await expect(createWarranty(db, input, null)).resolves.toEqual(saved);
});

test('silme kaydı, hatırlatıcıyı ve fişi birlikte temizler', async () => {
  await removeWarranty(db, saved);
  expect(deleteWarranty).toHaveBeenCalledWith(db, 'w1');
  expect(cancelReminders).toHaveBeenCalledWith('w1');
  expect(deleteReceipt).toHaveBeenCalledWith('fis.jpg');
});
