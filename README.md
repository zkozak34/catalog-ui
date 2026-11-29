This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Docker ile sunucu dağıtımı

`docker-compose.prod.yml` üç servis çalıştırır: `db` (PostgreSQL), `migrate` (migration'ları uygulayıp çıkar) ve `app` (Next.js, standalone çıktı).

```bash
cp .env.example .env   # POSTGRES_PASSWORD, AUTH_SECRET, ADMIN_*, NEXT_PUBLIC_SITE_URL değerlerini doldurun
docker compose -f docker-compose.prod.yml up -d --build

# İlk kurulumda örnek içerik (isteğe bağlı, mevcut kayıtların üzerine yazmaz)
docker compose -f docker-compose.prod.yml run --rm migrate pnpm exec prisma db seed
```

- Uygulama yalnızca `127.0.0.1:${APP_PORT}` üzerinden açılır. HTTPS için Nginx/Caddy gibi bir ters proxy ile `APP_PORT`'a yönlendirin.
- `NEXT_PUBLIC_SITE_URL` build sırasında koda gömülür; değiştirirseniz `--build` ile yeniden derleyin.
- Veriler `makpar_pgdata` (veritabanı) ve `makpar_uploads` (görsel/PDF) volume'larında kalır. Güncelleme: `git pull && docker compose -f docker-compose.prod.yml up -d --build`.
- Yedek: `docker compose -f docker-compose.prod.yml exec db pg_dump -U postgres makpar_db > yedek.sql` ve `makpar_uploads` volume'u.

## Brute-force ve spam koruması

- **Admin girişi:** Hatalı denemeler IP başına 15 dakikada 8, e-posta başına 10 ile sınırlı. Limit aşılınca doğru şifre de reddedilir. Koruma Auth.js uç noktasında da geçerlidir.
- **İletişim/teklif formu:** IP başına 10 dakikada 5, tüm site için saatte 100 talep. Ayrıca bot tuzağı (honeypot) alanı var.
- İstemci IP'si, ters proxy'nin eklediği `X-Forwarded-For` değerinin **son** girdisinden alınır. Nginx'te `proxy_set_header X-Forwarded-For $remote_addr;` (veya `$proxy_add_x_forwarded_for`), Caddy'de varsayılan ayar yeterlidir. Uygulama proxy olmadan doğrudan internete açılırsa bu başlık sahtelenebilir.
- Sayaçlar bellektedir: konteyner yeniden başlayınca sıfırlanır; tek konteyner için yeterlidir, birden fazla örnekte ortak bir depo (Redis) gerekir.

### Cloudflare Turnstile (opsiyonel bot doğrulaması)

`.env` içinde `TURNSTILE_SITE_KEY` ve `TURNSTILE_SECRET_KEY` doluysa iletişim formu ve admin girişi Turnstile ile korunur; boşsa kapalıdır.

1. Cloudflare panelinde Turnstile → Site ekle; alan adı olarak sitenizin domain'ini girin.
2. Site key ve secret key'i `.env`'e yazın, konteyneri yeniden başlatın (`up -d`). Anahtarlar çalışma zamanında okunur, yeniden build gerekmez.
3. Yerel denemede Cloudflare'in test anahtarları: site `1x00000000000000000000AA`, secret `1x0000000000000000000000000000000AA` (her zaman geçer).

## Müşteri modülü (yalnızca admin)

`/mak-admin/musteriler`: firma odaklı müşteri kayıtları (firma, yetkili, iletişim, vergi, adres, notlar, durum: Potansiyel/Aktif/Pasif).

- Listede arama (firma, yetkili, e-posta, telefon, vergi no, il) ve durum filtresi var; "CSV indir" aynı filtreyle Excel uyumlu (UTF-8, `;` ayraçlı) dosya üretir.
- Talep detayında "Müşteriye dönüştür" veya mevcut müşteriye bağlama yapılabilir. Müşteri silinirse bağlı talepler silinmez.
- Müşteri verisi kişisel veri içerir (KVKK): yalnızca panelde görünür, public sitede hiçbir yerde kullanılmaz. Veritabanı yedeklerini ve CSV dosyalarını buna göre koruyun.

## Ürün fiyatları (yalnızca admin)

Ürün formunda maliyet, KDV hariç ve KDV dahil satış fiyatı, KDV oranı ve para birimi girilebilir; KDV hariç/dahil alanları oran üzerinden birbirini otomatik günceller, maliyet girilince brüt kâr gösterilir. Fiyatlar sitede hiçbir yerde gösterilmez.

Güvenlik: `src/lib/db.ts` içinde Prisma istemcisi fiyat alanlarını varsayılan olarak **hiçbir sorguda döndürmez** (`omit`). Yalnızca yönetim paneli ürün düzenleme sorgusu `PRODUCT_PRICE_FIELDS_VISIBLE` ile bunları açıkça ister. Yeni bir yönetim sorgusu fiyat gerektiriyorsa aynı şekilde `omit: { ...PRODUCT_PRICE_FIELDS_VISIBLE }` verin.

## Satış modülü (yalnızca admin)

`/mak-admin/satislar`: müşteri seçilerek satış kaydı oluşturulur. Satır başına ürün seçilebilir (ad, KDV hariç birim fiyat ve KDV oranı ürün kartından gelir) veya serbest satır eklenir; adet, birim fiyat, KDV ve iskonto serbestçe değiştirilebilir. Durum: Beklemede / Ödendi / İptal. Satış no otomatik: `MKP-YYYY-NNNN`.

- Toplamlar tamsayı kuruş üzerinden hesaplanır (`src/lib/sales.ts`); form ve sunucu aynı fonksiyonu kullanır, sunucu formdan gelen toplamlara güvenmez.
- Müşteri bilgileri satışta kopya olarak saklanır; müşteri sonradan değişse veya silinse bile eski satış ve fatura çıktısı bozulmaz. Ürün silinirse satır adı ve fiyatı korunur.
- **Fatura çıktısı:** satış listesindeki "Fatura" butonu `/mak-admin/fatura/<id>` sayfasını açar; "Yazdır / PDF kaydet" ile A4 olarak yazdırılır veya PDF'e kaydedilir. Satıcı bilgileri (adres, vergi dairesi/no) Site Ayarları'ndan gelir.
- Bu çıktı **resmi fatura değildir**; mali değeri olan e-Fatura/e-Arşiv için GİB'e kayıtlı bir entegratör gerekir. Çıktının altındaki uyarı satırı bunu belirtir.
