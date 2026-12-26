---
name: open-pr
description: Kontrolleri çalıştırıp GitHub PR'ı açar. Kullanıcı "PR aç", "dev'e gönder", "test'e gönder", "main'e çıkalım" dediğinde kullan.
---

# PR aç

## Hedef dal

- `feat/*`, `fix/*`, `chore/*` → `dev`, squash merge. EAS çalışmaz.
- `dev` → `test`, **merge commit**. Başlık: `chore(release): dev → test`. Preview build'i veya OTA'yı başlatır.
- `test` → `main`, **merge commit**. Kalıcı dallar arasında squash yapma; dallar birbirinden kopar. Başlık: `chore(release): X.Y.Z`. Önce `release` skill'ini oku.
- `hotfix/*` → `main`. Merge sonrası aynı düzeltme için `main` → `fix/geri-tasi-...` → `dev` PR'ı aç.

## Adımlar

1. `npm run verify` geçmeli.
2. `git fetch origin`, hedef dalla çakışma varsa çöz.
3. `git push -u origin HEAD`.
4. `gh pr create --base <hedef> --title "<conventional başlık>" --body-file <dosya>`. Gövdeyi `.github/pull_request_template.md` ile doldur; uygulanmayan satırı sil. Squash'ta başlık commit mesajı olur, bu yüzden commitlint'e uymalı.
5. Native etkiyi doğru yaz: `package.json`'a native paket, `app.json`/`app.config.ts` veya SDK değişikliği varsa yeni build çıkar, yoksa OTA.
6. Kullanıcı otomatik merge isterse ve hedef `dev` ise PR'ı `--label automerge` ile aç.
7. `gh pr checks --watch` ile sonucu izle, sonucu bildir. AI Review reddettiyse `fix-review`.

PR'ı kullanıcı istemeden merge etme. Gövdeye yapay zeka imzası ekleme.
