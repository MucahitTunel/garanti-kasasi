import { render, screen, waitFor } from '@testing-library/react-native';
import * as LocalAuthentication from 'expo-local-authentication';

import { getSetting } from '@/shared/db';

import { AppLockGate } from './app-lock-gate';

jest.mock('expo-sqlite', () => ({ useSQLiteContext: () => mockDb }));
jest.mock('@/shared/db', () => ({ getSetting: jest.fn() }));
jest.mock('expo-local-authentication', () => ({
  SecurityLevel: { NONE: 0, SECRET: 1 },
  getEnrolledLevelAsync: jest.fn(async () => 1),
  authenticateAsync: jest.fn(),
}));
const mockDb = {};

test('kilit kapalıysa içerik doğrudan açılır', async () => {
  jest.mocked(getSetting).mockResolvedValue(null);
  await render(<AppLockGate>{null}</AppLockGate>);
  await waitFor(() => expect(screen.queryByText('Kasa kilitli')).toBeNull());
  expect(LocalAuthentication.authenticateAsync).not.toHaveBeenCalled();
});

test('doğrulama reddedilirse kilitli kalır', async () => {
  jest.mocked(getSetting).mockResolvedValue('1');
  jest
    .mocked(LocalAuthentication.authenticateAsync)
    .mockResolvedValue({ success: false, error: 'user_cancel' });
  await render(<AppLockGate>{null}</AppLockGate>);
  expect(await screen.findByText('Kasa kilitli')).toBeTruthy();
});
