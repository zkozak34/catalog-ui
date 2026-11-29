# CLAUDE.md — MAKPAR Limited Şirketi Kurumsal Web & Admin Platformu

## 1. Proje Amacı ve Bağlam

Bu proje, mevcut `makpar-ltd.com` yapısını ve belirlenen görsel tasarım yönünü baz alarak **MAKPAR Limited Şirketi** (makina ve makina ekipmanları ticaret/tedarik, ABS/akrilik levhalar, endüstriyel titreşim ve darbe sönümlendiriciler, metal/kauçuk/plastik endüstriyel ürünler ve özel üretim çözümleri, yurt içi/yurt dışı ticaret) için sıfırdan yeniden inşa edilen kurumsal web uygulaması ve yönetim panelidir.

- **Temel Hedef:** Kod müdahalesine gerek kalmadan tüm sayfa içeriklerini, ürün kataloglarını, PDF katalogları, gelen teklif/iletişim taleplerini ve site ayarlarını ve müşteri kayıtlarını `/mak-admin` paneli üzerinden yönetebilmek. Müşteri modülü yalnızca admin panelindedir; public sitede müşteri verisi kullanılmaz.
- **Dil:** Tüm arayüz metinleri, rota/içerik metinleri, hata mesajları ve kod yorumları temiz Türkçe olmalı (ihtiyaç halinde çoklu dil genişletmesine uygun mimari bırakılmalı).

## 2. Teknoloji Stack ve Sabit Kararlar

Aksi açıkça talep edilmedikçe bu teknoloji tercihleri değiştirilmez:

- **Paket Yöneticisi:** `pnpm` (tüm bağımlılık ve komutlarda `pnpm` / `pnpm dlx` kullan)
- **Framework:** Next.js (App Router) + TypeScript (`strict: true`)
- **UI & Stil:** Tailwind CSS + `shadcn/ui` + `lucide-react`
- **Veritabanı & ORM:** Yerel PostgreSQL + Prisma ORM
- **Kimlik Doğrulama:** Auth.js (NextAuth) — `/mak-admin` sayfaları ve korumalı mutasyon route'ları session kontrolü ile korunmalı
- **Dosya, Görsel & PDF Yükleme:** Yerel disk tabanlı storage katmanı (`src/lib/storage.ts`) — ürün görselleri ve PDF kataloglar için; ileride S3 / Supabase Storage gibi bulut servislere taşınabilecek soyutlamaya sahip olmalı
- **Form & Validasyon:** `react-hook-form` + `zod`

## 3. Standart Komutlar

```bash
# Bağımlılıkları yükle
pnpm install

# Geliştirme sunucusu
pnpm dev

# Tip ve lint kontrolleri
pnpm exec tsc --noEmit
pnpm lint

# Prisma migration, client ve seed işlemleri
pnpm exec prisma generate
pnpm exec prisma migrate dev
pnpm exec prisma db seed

# Production build
pnpm build
pnpm start
```

## 4. Git ve Commit Kuralları

- Her adımı ve her kritik geliştirmeyi **ayrı bir commit** olarak at; yarım bırakılan işi commitleme.
- Commit mesajları **İngilizce** olmalı ve Conventional Commits önekleri kullanmalı: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`, `style:`, `perf:`.
- Mesaj kısa ve emir kipinde olsun (örn. `feat: add catalog PDF upload`).
- `.env`, yüklenen dosyalar (`uploads/`) ve `src/generated/` asla commitlenmez.
