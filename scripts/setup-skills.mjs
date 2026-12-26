/** Resmi Expo, RevenueCat ve AdMob skill'lerini proje kapsamında kurar. Tekrar çalıştırılabilir. */
import { spawnSync } from 'node:child_process';

const run = (command) => {
  console.log(`\n> ${command}`);
  return spawnSync(command, { stdio: 'inherit', shell: true }).status === 0;
};

if (!run('claude --version')) {
  console.error('\nClaude Code bulunamadı: npm install -g @anthropic-ai/claude-code');
  process.exit(1);
}

const steps = [
  'claude plugin marketplace add anthropics/claude-plugins-official',
  'claude plugin marketplace add RevenueCat/ai-toolkit',
  'claude plugin install expo@claude-plugins-official --scope project',
  'claude plugin install revenuecat@RevenueCat --scope project',
  'npx --yes skills@latest add google/skills/skills/ads --skill google-mobile-ads-validate --agent claude-code --yes',
];
const failed = steps.filter((step) => !run(step));

if (failed.length > 0) {
  console.error(`\nBaşarısız adımlar:\n- ${failed.join('\n- ')}`);
  process.exit(1);
}
console.log(
  "\nTamam. Claude Code'u yeniden aç, /mcp ile Expo ve RevenueCat hesaplarına giriş yap.",
);
