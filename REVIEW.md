# AI Review kuralları

Yalnız bu PR'ın getirdiği sorunları bildir. Kanıtı kodda göster; emin değilsen `suggestion` yaz. Biçim ve lint konularını atla, CI bakıyor.

## critical (merge'i engeller)

- Çökme, veri kaybı, yanlış garanti tarihi veya yanlış hatırlatıcı.
- Yayınlanmış migration'ı değiştirmek; `DROP`/`RENAME`; geriye uyumsuz şema.
- SQL'e metin birleştirerek değer koymak.
- Repoya veya `EXPO_PUBLIC_` değişkenine giren gizli anahtar.
- Pro kullanıcıya reklam; `pro` kontrolünü atlayan yol; satın almayı geri yüklemenin kaldırılması.
- Rıza alınmadan reklam SDK'sını başlatmak; production dışında gerçek reklam birimi.
- Uygulama kilidini atlatan yol (ör. native modal).
- Native değişiklik içerdiği halde PR'da "yalnız OTA" yazması.
- CI, lint veya bu dosyadaki kuralları gerekçesiz gevşetmek.

## warning

- `domain/` altında testsiz yeni kural; mimari sınırı dolaşmak.
- Yakalanmayan promise, temizlenmeyen dinleyici, eksik hata/boş durumu.
- Erişilebilirlik etiketi olmayan dokunulabilir öğe.

## suggestion

- Daha basit veya daha okunur çözüm. En çok 3 adet.
