/** Commit mesajı kuralları. Hem yerel commit-msg hook'u hem CI bu dosyayı kullanır. */
const AI_ATTRIBUTION =
  /co-authored-by:.*(claude|anthropic|copilot|codex|cursor)|generated (with|by).*(claude|codex|copilot|cursor)|noreply@anthropic\.com|claude\.ai\/code|claude-session:/i;

export default {
  extends: ['@commitlint/config-conventional'],
  plugins: [
    {
      rules: {
        'no-ai-attribution': ({ raw }) => [
          !AI_ATTRIBUTION.test(raw ?? ''),
          'commit mesajında yapay zeka imzası (Co-Authored-By, Generated with, oturum linki) olamaz',
        ],
      },
    },
  ],
  // Varsayılan ignore listesi (Merge, Revert...) imza kuralını da atlardı.
  defaultIgnores: false,
  ignores: [(message) => /^(Merge (branch|pull request|remote-tracking)|Revert ")/.test(message)],
  rules: {
    'no-ai-attribution': [2, 'always'],
    'type-enum': [
      2,
      'always',
      ['feat', 'fix', 'perf', 'refactor', 'test', 'docs', 'build', 'ci', 'chore', 'revert'],
    ],
    'scope-enum': [
      2,
      'always',
      [
        'warranties',
        'reminders',
        'purchases',
        'ads',
        'app-lock',
        'settings',
        'app',
        'shared',
        'db',
        'ci',
        'deps',
        'release',
        'skills',
      ],
    ],
    'subject-case': [0],
    'header-max-length': [2, 'always', 72],
    'body-max-line-length': [0],
    'footer-max-line-length': [0],
  },
};
