---
name: commit
description: Değişiklikleri Conventional Commits kurallarıyla commit eder. Kullanıcı "commit at", "değişiklikleri kaydet" dediğinde veya bir iş commit'e hazır olduğunda kullan.
---

# Commit

1. `git status` ve `git diff` ile değişikliğe bak. Dal `main`, `test` veya `dev` ise önce `git switch -c feat/kisa-ad` (hata düzeltmesinde `fix/`, bakımda `chore/`).
2. Farklı amaçlı değişiklikleri ayrı commit'lere böl. Dosyaları adıyla ekle; `git add -A` kullanma. `.env*`, anahtar ve `google-service-account.json` eklenmez.
3. Mesajı yaz ve commit et. Hook hata verirse sebebi düzelt, yeniden dene. `--no-verify` yok.

## Biçim

```
<tip>(<kapsam>): <ne değişti>

<neden gerekti; yalnız başlıktan anlaşılmıyorsa>
```

- Tip: `feat fix perf refactor test docs build ci chore revert`
- Kapsam: `commitlint.config.mjs` içindeki `scope-enum`. Yeni özellik eklerken listeye de ekle. Kararsızsan kapsamı yazma.
- Başlık en çok 72 karakter, Türkçe, sonunda nokta yok, sonucu anlatır.

İyi: `fix(reminders): geçmiş tarihe bildirim kurma`
Kötü: `fix: bug düzeltildi`, `update files`

## İmza yasağı

Mesaja `Co-Authored-By: Claude`, `Generated with Claude Code`, Anthropic e-postası veya oturum linki **eklenmez**. Commit yalnız kullanıcının git kimliğiyle atılır; `--author` ve `git config user.*` değiştirilmez.
