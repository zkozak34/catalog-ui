import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

// Not: Metinlerin çoğu makpar-ltd.com'dan alınmıştır. Eksik alanlar yer tutucudur;
// /mak-admin üzerinden düzenlenebilir.

async function main() {
  await db.siteSetting.upsert({
    where: { id: "main" },
    update: {},
    create: {
      id: "main",
      companyName: "MAKPAR Limited Şirketi",
      tagline: "Makina ve makina ekipmanları ticaretinde öncü çözüm ortağınız",
      phones: ["+90 532 574 49 55"],
      email: "info@makpar-ltd.com",
      address: "Fatih Mahallesi 203. Sokak No:43, Esenler, İstanbul",
      mapLat: 41.0431,
      mapLng: 28.8906,
      whatsappNumber: "905325744955",
      whatsappText: "Merhaba, ürünleriniz hakkında bilgi almak istiyorum.",
      socialLinks: { instagram: "", linkedin: "", facebook: "" },
      seoTitle: "MAKPAR Limited Şirketi | Makina ve Makina Ekipmanları",
      seoDescription:
        "Yurt içi ve yurt dışı makina ticareti, makina yedek parçaları, metal, kauçuk ve plastik endüstriyel ürünler ile özel üretim çözümleri.",
    },
  });

  const pages = [
    {
      key: "home",
      title: "Anasayfa",
      data: {
        hero: {
          left: {
            eyebrow: "01 / Makina Alım-Satım",
            title: "Makina parkında zengin portföy",
            text: "İkinci el ve sıfır makina portföyümüzle tarım, tekstil, CNC ve iplik makinalarında yurt içi ve yurt dışı tedarik sağlıyoruz. Sattığımız makinalara 6 ay garanti veriyoruz.",
            ctaLabel: "Makinaları İncele",
            ctaHref: "/urunler",
          },
          right: {
            eyebrow: "02 / Özel Üretim",
            title: "Makina ve mobilya ekipmanları",
            text: "Standart ürünlerin yanında müşteri tasarımına veya numunesine göre özel parça üretiyoruz. Metal, kauçuk ve plastik ürünlerde Avrupa standartlarında kalite.",
            ctaLabel: "Teklif Al",
            ctaHref: "/iletisim?konu=teklif",
          },
        },
        slogans: [
          "Makina parkında bulunan zengin portföy",
          "Yurt dışı ve yurt içinde kazanılmış profesyonel tecrübe",
          "Makina ve makina ekipmanları ticaretinde öncü çözüm ortağınız",
        ],
        featured: {
          title: "Öne çıkan ürün grupları",
          text: "Tarım, tekstil, CNC ve iplik makinalarından yedek parçalara kadar geniş ürün yelpazemizi keşfedin.",
        },
        catalogCta: {
          title: "Katalog ve teknik dokümanlar",
          text: "Ürün kataloglarımızı PDF olarak inceleyin veya indirin.",
          ctaLabel: "Kataloglara Git",
        },
        advantages: [
          {
            title: "6 ay garanti",
            text: "Sattığımız makinalara 6 aylık garanti, sonrasında servis ve yedek parça desteği.",
          },
          {
            title: "Yurt dışı tedarik",
            text: "Yurt dışındaki bağlantılarımızla ikinci el ve sıfır makina temini konusunda uzman danışmanlık.",
          },
          {
            title: "Özel üretim",
            text: "Müşteri tasarımı ve numunesine göre metal, kauçuk ve plastik parça üretimi.",
          },
          {
            title: "1995'ten beri",
            text: "Esenler, İstanbul merkezli, dürüstlük ve kalite üzerine kurulu köklü deneyim.",
          },
        ],
        quoteCta: {
          title: "İhtiyacınız olan makina veya ekipman için hızlı teklif alın",
          text: "Talebinizi iletin, size en kısa sürede dönelim.",
          ctaLabel: "Hızlı Teklif Al",
        },
      },
    },
    {
      key: "about",
      title: "Kurumsal",
      data: {
        intro:
          "MAKPAR Limited Şirketi, 1995 yılında İstanbul Esenler'de Esen Mobilya adıyla başlayan yolculuğunu bugün makina ve makina yedek parçaları ticaretiyle sürdürmektedir.",
        history: [
          {
            year: "1995",
            text: "Esenler, İstanbul'da Esen Mobilya olarak mobilya ve mobilya ekipmanları alanında faaliyete başladı.",
          },
          {
            year: "2017",
            text: "Faaliyetler Esen Mobilya ve MAKPAR Limited Şirketi olmak üzere iki ayrı yapıda yürütülmeye başlandı.",
          },
          {
            year: "Bugün",
            text: "MAKPAR, makina ve makina yedek parçaları alım-satımı ile özel üretim ekipmanlarında hizmet veriyor.",
          },
        ],
        mission:
          "Müşterilerimize dürüstlük ve kalite ilkesiyle, ihtiyaç duydukları makina ve ekipmanı doğru fiyatla, güvenle tedarik etmek.",
        vision:
          "Makina ve makina ekipmanları ticaretinde yurt içi ve yurt dışında tercih edilen, güvenilir çözüm ortağı olmak.",
        values: [
          { title: "Dürüstlük", text: "Her işlemde şeffaf ve güvenilir iletişim." },
          { title: "Kalite", text: "Ürünlerimizde Avrupa standartlarında kalite anlayışı." },
          { title: "Tecrübe", text: "Tarım, tekstil, CNC ve iplik makinalarında yılların birikimi." },
        ],
      },
    },
    {
      key: "catalog",
      title: "Katalog",
      data: {
        intro:
          "Ürün gruplarımıza ait katalog ve teknik dokümanları görüntüleyebilir veya PDF olarak indirebilirsiniz.",
        emptyText: "Henüz yayınlanmış katalog bulunmuyor.",
      },
    },
    {
      key: "contact",
      title: "İletişim",
      data: {
        intro:
          "Makina, yedek parça veya özel üretim talepleriniz için bize ulaşın. En kısa sürede dönüş yapalım.",
        formTitle: "Bize yazın",
        successText: "Talebiniz alındı. En kısa sürede sizinle iletişime geçeceğiz.",
      },
    },
  ];

  for (const p of pages) {
    await db.pageContent.upsert({
      where: { key: p.key },
      update: {},
      create: p,
    });
  }

  const categories = [
    { name: "Tarım Makinaları", slug: "tarim-makinalari", description: "İkinci el ve sıfır tarım makinaları.", imageUrl: "/seed/urun1.jpg" },
    { name: "Tekstil Makinaları", slug: "tekstil-makinalari", description: "Tekstil üretimi için makina tedariği.", imageUrl: "/seed/urun1.jpg" },
    { name: "CNC Makinaları", slug: "cnc-makinalari", description: "İkinci el ve sıfır CNC tezgahları.", imageUrl: "/seed/urun1.jpg" },
    { name: "İplik Makinaları", slug: "iplik-makinalari", description: "İplik üretim hatları ve makinaları.", imageUrl: "/seed/urun1.jpg" },
    { name: "Makina Yedek Parçaları", slug: "makina-yedek-parcalari", description: "Satış sonrası servis ve yedek parça desteği.", imageUrl: "/seed/urun2.jpg" },
    { name: "Endüstriyel Ekipmanlar", slug: "endustriyel-ekipmanlar", description: "Metal, kauçuk ve plastik ürünler ile özel üretim parçalar.", imageUrl: "/seed/urun2.jpg" },
  ];

  const catIds: Record<string, string> = {};
  for (const [i, c] of categories.entries()) {
    const row = await db.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: { ...c, order: i },
    });
    catIds[c.slug] = row.id;
  }

  const products = [
    {
      name: "Tarım Makinası Alım-Satım",
      slug: "tarim-makinasi-alim-satim",
      cat: "tarim-makinalari",
      summary: "İkinci el ve sıfır tarım makinası temini.",
      description: "Yurt dışı bağlantılarımızla ihtiyacınıza uygun tarım makinasını tedarik ediyoruz. Satılan makinalara 6 ay garanti verilir.",
      specs: [{ key: "Durum", value: "İkinci el / Sıfır" }, { key: "Garanti", value: "6 ay" }],
      featured: true,
    },
    {
      name: "Tekstil Makinası Alım-Satım",
      slug: "tekstil-makinasi-alim-satim",
      cat: "tekstil-makinalari",
      summary: "Tekstil sektörüne yönelik makina temini ve danışmanlık.",
      description: "Tekstil makinalarında yıllara dayalı tecrübemizle doğru makinayı bulmanıza yardımcı oluyoruz.",
      specs: [{ key: "Durum", value: "İkinci el / Sıfır" }, { key: "Garanti", value: "6 ay" }],
      featured: true,
    },
    {
      name: "CNC Makina Alım-Satım",
      slug: "cnc-makina-alim-satim",
      cat: "cnc-makinalari",
      summary: "CNC tezgahlarında yurt içi ve yurt dışı tedarik.",
      description: "İkinci el ve sıfır CNC makinaları için tedarik ve teknik danışmanlık hizmeti.",
      specs: [{ key: "Durum", value: "İkinci el / Sıfır" }, { key: "Garanti", value: "6 ay" }],
      featured: true,
    },
    {
      name: "İplik Makinası Alım-Satım",
      slug: "iplik-makinasi-alim-satim",
      cat: "iplik-makinalari",
      summary: "İplik üretim makinalarında geniş portföy.",
      description: "İplik makinalarında yılların tecrübesiyle tedarik ve satış sonrası destek sağlıyoruz.",
      specs: [{ key: "Durum", value: "İkinci el / Sıfır" }, { key: "Garanti", value: "6 ay" }],
      featured: false,
    },
    {
      name: "Makina Yedek Parçaları",
      slug: "makina-yedek-parcalari-urun",
      cat: "makina-yedek-parcalari",
      summary: "Garanti sonrası servis ve yedek parça.",
      description: "Sattığımız makinalar için garanti süresi sonrasında servis ve yedek parça sağlıyoruz.",
      specs: [{ key: "Hizmet", value: "Servis ve yedek parça" }],
      featured: false,
    },
    {
      name: "Özel Üretim Metal / Kauçuk / Plastik Parçalar",
      slug: "ozel-uretim-parcalar",
      cat: "endustriyel-ekipmanlar",
      summary: "Müşteri tasarımı veya numunesine göre özel parça üretimi.",
      description: "Standart ürünlerle birlikte müşterilerimizin tasarımına veya numunesine göre özel parçalar üretiyoruz. Kalitemiz Avrupa standartlarındadır.",
      specs: [{ key: "Malzeme", value: "Metal, kauçuk, plastik" }, { key: "Üretim", value: "Tasarım veya numuneye göre" }],
      featured: true,
    },
  ];

  for (const [i, p] of products.entries()) {
    await db.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        name: p.name,
        slug: p.slug,
        categoryId: catIds[p.cat],
        summary: p.summary,
        description: p.description,
        specs: p.specs,
        images: [p.cat === "endustriyel-ekipmanlar" || p.cat === "makina-yedek-parcalari" ? "/seed/urun2.jpg" : "/seed/urun1.jpg"],
        isFeatured: p.featured,
        order: i,
      },
    });
  }

  console.log("Seed tamamlandı.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
