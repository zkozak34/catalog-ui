<p align="center">
  <img src="screenshots/00-kapak.png" alt="MAKPAR kurumsal web sitesi ve yönetim paneli" width="100%">
</p>

# MAKPAR Kurumsal Web & Yönetim Platformu

MAKPAR Limited Şirketi (makina ve makina ekipmanları ticareti, metal/kauçuk/plastik ürünler, özel üretim) için geliştirilmiş, SEO uyumlu kurumsal web sitesi ve `/mak-admin` altında çalışan yönetim paneli. Sayfa içerikleri, ürünler, PDF kataloglar, gelen talepler, müşteriler ve satışlar kod yazmadan panelden yönetilir. Tüm arayüz Türkçedir.

## Özellikler

**Genel site**
- Anasayfa (iki odaklı hero), kurumsal, ürünler (kategori filtresi ve arama), ürün detay, PDF katalog görüntüleme/indirme, iletişim ve teklif formu
- Mobil uyumlu, `sitemap.xml` ve `robots.txt`, ürün sayfaları için SEO meta
- Teklif/iletişim formu: telefon maskesi, çoklu ürün seçimi, spam koruması, isteğe bağlı e-posta bildirimi

**Yönetim paneli (`/mak-admin`)**
- **Sayfa içerikleri:** anasayfa, kurumsal, katalog ve iletişim metinleri, SEO alanları
- **Ürünler ve kategoriler:** görsel yükleme, teknik özellikler, sıralama, yayın durumu; panelde görünen **maliyet / KDV hariç / KDV dahil fiyat** alanları (sitede asla gösterilmez)
- **PDF kataloglar:** yükleme ve ürünlerle ilişkilendirme
- **Talepler:** durum takibi, müşteriye dönüştürme
- **Müşteriler:** firma odaklı kayıtlar, arama/filtre, CSV dışa aktarma
- **Satışlar:** müşteri ve ürün seçimi, serbest fiyat/iskonto/KDV, ödeme durumu, otomatik satış no ve **yazdırılabilir fatura çıktısı**
- **Site ayarları:** firma bilgileri, vergi bilgileri, harita, WhatsApp, sosyal medya

## Ekran görüntüleri

### Genel site

| Anasayfa | Ürünler | Ürün detay |
|---|---|---|
| <img src="screenshots/site-masaustu-01-anasayfa.png" width="300"> | <img src="screenshots/site-masaustu-03-urunler.png" width="300"> | <img src="screenshots/site-masaustu-04-urun-detay.png" width="300"> |

| Kurumsal | İletişim | Mobil |
|---|---|---|
| <img src="screenshots/site-masaustu-02-kurumsal.png" width="300"> | <img src="screenshots/site-masaustu-06-iletisim.png" width="300"> | <img src="screenshots/site-mobil-01-anasayfa.png" width="160"> |

<details>
<summary>Diğer genel site sayfaları</summary>

| Katalog | Teklif formu | 404 |
|---|---|---|
| <img src="screenshots/site-masaustu-05-katalog.png" width="300"> | <img src="screenshots/site-masaustu-07-teklif-formu.png" width="300"> | <img src="screenshots/site-masaustu-08-404.png" width="300"> |

Mobil: [kurumsal](screenshots/site-mobil-02-kurumsal.png) · [ürünler](screenshots/site-mobil-03-urunler.png) · [ürün detay](screenshots/site-mobil-04-urun-detay.png) · [katalog](screenshots/site-mobil-05-katalog.png) · [iletişim](screenshots/site-mobil-06-iletisim.png) · [teklif formu](screenshots/site-mobil-07-teklif-formu.png)
</details>

### Yönetim paneli

| Özet | Talepler | Müşteriler |
|---|---|---|
| <img src="screenshots/admin-02-ozet.png" width="300"> | <img src="screenshots/admin-03-talepler.png" width="300"> | <img src="screenshots/admin-05-musteriler.png" width="300"> |

| Satışlar | Satış formu | Fatura çıktısı |
|---|---|---|
| <img src="screenshots/admin-07-satislar.png" width="300"> | <img src="screenshots/admin-08-satis-duzenle.png" width="300"> | <img src="screenshots/admin-09-fatura-cikti.png" width="300"> |

| Ürün formu (fiyatlandırma) | Sayfa içeriği | Site ayarları |
|---|---|---|
| <img src="screenshots/admin-11-urun-duzenle.png" width="300"> | <img src="screenshots/admin-17-sayfa-icerik-anasayfa.png" width="300"> | <img src="screenshots/admin-18-ayarlar.png" width="300"> |

<details>
<summary>Diğer panel ekranları</summary>

[Giriş](screenshots/admin-01-giris.png) · [Talep detayı](screenshots/admin-04-talep-detay.png) · [Müşteri formu](screenshots/admin-06-musteri-duzenle.png) · [Ürünler](screenshots/admin-10-urunler.png) · [Kategoriler](screenshots/admin-12-kategoriler.png) · [Kategori formu](screenshots/admin-13-kategori-duzenle.png) · [PDF kataloglar](screenshots/admin-14-kataloglar.png) · [Katalog formu](screenshots/admin-15-katalog-duzenle.png) · [Sayfa içerikleri](screenshots/admin-16-sayfalar.png) · [Mobil özet](screenshots/19-mobil-ozet.png)
</details>

> Görüntülerdeki müşteri, firma ve satış verileri örnek/maskelenmiş verilerdir.

## Teknoloji

Next.js (App Router) · TypeScript (`strict`) · Tailwind CSS · shadcn/ui · lucide-react · PostgreSQL · Prisma · Auth.js · react-hook-form · zod · Docker

## Hızlı başlangıç (geliştirme)

Gereksinimler: Node.js, `pnpm`, Docker.

```bash
pnpm install
cp .env.example .env            # AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD değerlerini doldurun
docker compose up -d            # yerel PostgreSQL (docker-compose.yml)
pnpm exec prisma migrate deploy # migration'ları uygula
pnpm exec prisma db seed        # örnek içerik (isteğe bağlı, mevcut kayıtların üzerine yazmaz)
pnpm dev                        # http://localhost:3000
```

Yönetim paneli: `http://localhost:3000/mak-admin` (giriş bilgileri `.env` içindeki `ADMIN_EMAIL` / `ADMIN_PASSWORD`).

| Komut | Açıklama |
|---|---|
| `pnpm dev` | Geliştirme sunucusu |
| `pnpm build` / `pnpm start` | Production derlemesi ve çalıştırma |
| `pnpm exec tsc --noEmit` | Tip kontrolü |
| `pnpm lint` | ESLint |
| `pnpm exec prisma migrate dev` | Yeni migration oluştur (geliştirme) |
| `pnpm exec prisma db seed` | Örnek içerik |

### Ortam değişkenleri

Tamamı `.env.example` içinde açıklıdır. Başlıcaları:

| Değişken | Açıklama |
|---|---|
| `DATABASE_URL` | PostgreSQL bağlantısı |
| `NEXT_PUBLIC_SITE_URL` | Sitenin yayın adresi (build sırasında gömülür) |
| `AUTH_SECRET` | `openssl rand -base64 32` ile üretin |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Admin giriş bilgileri (güçlü bir parola kullanın) |
| `SMTP_*`, `MAIL_FROM`, `NOTIFY_EMAIL` | İsteğe bağlı e-posta bildirimi; `SMTP_HOST` boşsa kapalı |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | İsteğe bağlı bot doğrulaması |
| `MAX_IMAGE_MB`, `MAX_PDF_MB` | Yükleme limitleri |

## Proje yapısı

```
src/app/(public)/        genel site sayfaları
src/app/mak-admin/       yönetim paneli ve fatura çıktısı
src/components/          public/, admin/ ve shadcn ui/ bileşenleri
src/lib/actions/         sunucu eylemleri (zod doğrulamalı)
src/lib/                 db, auth, storage, mail, sales, rate-limit, turnstile
prisma/                  şema, migration'lar, seed
```

Dosya yüklemeleri `uploads/` altında yerel diskte tutulur (`src/lib/storage.ts` bulut depolamaya taşınabilecek bir soyutlamadır).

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

## Güvenlik

- **Arama motorları:** `/mak-admin` tüm sayfalarda `noindex, nofollow` (meta ve `X-Robots-Tag`) taşır. Adres `robots.txt`'te bilerek listelenmez.
- **Brute-force ve spam:** Admin girişinde hatalı denemeler IP başına 15 dakikada 8, e-posta başına 10 ile sınırlıdır (Auth.js uç noktasında da geçerli). İletişim/teklif formunda IP başına 10 dakikada 5, tüm site için saatte 100 talep; ayrıca honeypot alanı vardır.
- İstemci IP'si, ters proxy'nin eklediği `X-Forwarded-For` değerinin **son** girdisinden alınır. Nginx'te `proxy_set_header X-Forwarded-For $remote_addr;` (veya `$proxy_add_x_forwarded_for`), Caddy'de varsayılan ayar yeterlidir. Uygulama proxy olmadan doğrudan internete açılırsa bu başlık sahtelenebilir.
- Sayaçlar bellektedir: konteyner yeniden başlayınca sıfırlanır; tek konteyner için yeterlidir, birden fazla örnekte ortak bir depo (Redis) gerekir.
- **Fiyat gizliliği:** `src/lib/db.ts` içinde Prisma istemcisi ürün fiyat alanlarını varsayılan olarak **hiçbir sorguda döndürmez** (`omit`). Yalnızca yönetim paneli sorguları `omit: { ...PRODUCT_PRICE_FIELDS_VISIBLE }` (veya açık `select`) ile bunları ister.
- **Veri erişim sınırı:** `src/lib/db.ts` `server-only` ile korunur (client bileşeni import ederse derleme kırılır). Genel site veritabanını doğrudan değil, yalnızca `src/lib/public-data.ts` üzerinden okur; her sorguda açık `select` vardır ve müşteri/talep/satış tablolarına bu dosyadan erişim yoktur. Bu kural ESLint ile zorlanır (`no-restricted-imports`): genel sayfalarda `@/lib/db` import etmek lint hatasıdır. Yönetim okumaları `src/lib/admin-data.ts` ve panel sayfalarındadır.
- **Yüklemeler:** MIME, boyut ve dosya imzası (magic byte) doğrulanır; yükleme ucu yalnızca oturumlu admine açıktır.

### Cloudflare Turnstile (opsiyonel bot doğrulaması)

`.env` içinde `TURNSTILE_SITE_KEY` ve `TURNSTILE_SECRET_KEY` doluysa iletişim formu ve admin girişi Turnstile ile korunur; boşsa kapalıdır.

1. Cloudflare panelinde Turnstile → Site ekle; alan adı olarak sitenizin domain'ini girin.
2. Site key ve secret key'i `.env`'e yazın, konteyneri yeniden başlatın (`up -d`). Anahtarlar çalışma zamanında okunur, yeniden build gerekmez.
3. Yerel denemede Cloudflare'in test anahtarları: site `1x00000000000000000000AA`, secret `1x0000000000000000000000000000000AA` (her zaman geçer).

## Yönetim modülleri

### Müşteriler

`/mak-admin/musteriler`: firma odaklı müşteri kayıtları (firma, yetkili, iletişim, vergi, adres, notlar, durum: Potansiyel/Aktif/Pasif).

- Listede arama (firma, yetkili, e-posta, telefon, vergi no, il) ve durum filtresi var; "CSV indir" aynı filtreyle Excel uyumlu (UTF-8, `;` ayraçlı) dosya üretir.
- Talep detayında "Müşteriye dönüştür" veya mevcut müşteriye bağlama yapılabilir. Müşteri silinirse bağlı talepler silinmez.
- Müşteri verisi kişisel veri içerir (KVKK): yalnızca panelde görünür, public sitede hiçbir yerde kullanılmaz. Veritabanı yedeklerini ve CSV dosyalarını buna göre koruyun.

### Ürün fiyatları

Ürün formunda maliyet, KDV hariç ve KDV dahil satış fiyatı, KDV oranı ve para birimi girilebilir; KDV hariç/dahil alanları oran üzerinden birbirini otomatik günceller, maliyet girilince brüt kâr gösterilir. Fiyatlar sitede hiçbir yerde gösterilmez (bkz. Güvenlik).

### Satışlar ve fatura çıktısı

`/mak-admin/satislar`: müşteri seçilerek satış kaydı oluşturulur. Satır başına ürün seçilebilir (ad, KDV hariç birim fiyat ve KDV oranı ürün kartından gelir) veya serbest satır eklenir; adet, birim fiyat, KDV ve iskonto serbestçe değiştirilebilir. Durum: Beklemede / Ödendi / İptal. Satış no otomatik: `MKP-YYYY-NNNN`.

- Toplamlar tamsayı kuruş üzerinden hesaplanır (`src/lib/sales.ts`); form ve sunucu aynı fonksiyonu kullanır, sunucu formdan gelen toplamlara güvenmez.
- Müşteri bilgileri satışta kopya olarak saklanır; müşteri sonradan değişse veya silinse bile eski satış ve fatura çıktısı bozulmaz. Ürün silinirse satır adı ve fiyatı korunur.
- **Fatura çıktısı:** satış listesindeki "Fatura" butonu `/mak-admin/fatura/<id>` sayfasını açar; "Yazdır / PDF kaydet" ile A4 olarak yazdırılır veya PDF'e kaydedilir. Satıcı bilgileri (adres, vergi dairesi/no) Site Ayarları'ndan gelir.
- Bu çıktı **resmi fatura değildir**; mali değeri olan e-Fatura/e-Arşiv için GİB'e kayıtlı bir entegratör gerekir. Çıktının altındaki uyarı satırı bunu belirtir.
- Satış silmek faturayı da yok eder; iptal için durum alanını kullanın.

## Geliştirme kuralları

Proje kararları ve commit kuralları için [CLAUDE.md](CLAUDE.md) dosyasına bakın (Conventional Commits, İngilizce commit mesajları).
