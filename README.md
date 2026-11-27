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
