/**
 * AI Review çıktısını karara çevirir. Kararı model değil bu dosya verir:
 * en az bir "critical" bulgu varsa reddet. Çıktı yok/bozuksa da reddet.
 */
const fs = require('node:fs');

const LABEL = { critical: '🔴 Kritik', warning: '🟡 Uyarı', suggestion: '🔵 Öneri' };

function decide(raw) {
  let output;
  try {
    output = JSON.parse(raw);
  } catch {
    output = null;
  }
  const findings = output?.findings;
  const valid = Array.isArray(findings) && findings.every((f) => f && f.severity in LABEL);
  if (!valid) {
    return {
      approved: false,
      body: '**AI Review tamamlanamadı.** Geçerli sonuç dönmedi; işi yeniden çalıştır.',
    };
  }

  const critical = findings.filter((f) => f.severity === 'critical').length;
  const approved = critical === 0;
  const lines = [
    approved ? '**AI Review: onaylandı**' : `**AI Review: reddedildi** (${critical} kritik bulgu)`,
    '',
    output.summary ?? '',
  ];
  for (const severity of Object.keys(LABEL)) {
    for (const f of findings.filter((item) => item.severity === severity)) {
      const where = f.file ? ` \`${f.file}${f.line ? `:${f.line}` : ''}\`` : '';
      lines.push('', `- ${LABEL[severity]}${where}: ${f.message}`);
    }
  }
  return { approved, body: lines.join('\n') };
}

module.exports = { decide };

if (require.main === module) {
  const { approved, body } = decide(process.env.REVIEW_OUTPUT ?? '');
  fs.writeFileSync('review-body.md', body);
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `approved=${approved}\n`);
}
