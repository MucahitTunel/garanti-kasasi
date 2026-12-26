const mockConfigure = jest.fn();
const mockEnv = { revenueCatKey: undefined as string | undefined };
let mockVariant = 'development';

jest.mock('react-native-purchases', () => ({
  __esModule: true,
  default: { configure: (...args: unknown[]) => mockConfigure(...args), setLogLevel: jest.fn() },
  LOG_LEVEL: { DEBUG: 'DEBUG' },
}));
jest.mock('react-native-purchases-ui', () => ({ __esModule: true, default: {} }));
jest.mock('@/shared/config/env', () => ({
  get env() {
    return mockEnv;
  },
  get variant() {
    return mockVariant;
  },
}));

function load(): typeof import('./client') {
  let client!: typeof import('./client');
  jest.isolateModules(() => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    client = require('./client');
  });
  return client;
}

beforeEach(() => {
  mockConfigure.mockClear();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

test.each([
  ['development', undefined, false],
  ['development', 'test_abc', true],
  ['preview', 'test_abc', false],
  ['production', 'test_abc', false],
  ['production', 'goog_abc', true],
])('%s ortamında %s anahtarı -> %s', (variant, key, expected) => {
  mockVariant = variant;
  mockEnv.revenueCatKey = key;
  expect(load().configurePurchases()).toBe(expected);
  expect(mockConfigure).toHaveBeenCalledTimes(expected ? 1 : 0);
});

test('hasPro yalnızca aktif pro yetkisine bakar', () => {
  const { hasPro } = load();
  const info = (active: object) => ({ entitlements: { active } }) as never;
  expect(hasPro(info({ pro: {} }))).toBe(true);
  expect(hasPro(info({ baska: {} }))).toBe(false);
});
