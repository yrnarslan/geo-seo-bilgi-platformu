-- Bilgi Pusulasi veritabani: sema ve ornek veri (SQL Server)
-- 1) Once bos bir veritabani olusturun:
--      CREATE DATABASE BilgiPlatformu COLLATE Turkish_CI_AS;
-- 2) Bu betigi o veritabaninda calistirin.
-- Not: kullanici (admin) tablosunun verisi bu betige dahil degildir.

USE [BilgiPlatformu]
GO
/****** Nesnesi: Table [dbo].[etiket] Betik Tarihi: 24.12.2026 16:30:27 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[etiket](
	[id] [int] IDENTITY(1,1) NOT NULL,
	[ad] [nvarchar](100) NOT NULL,
	[slug] [nvarchar](200) NOT NULL,
 CONSTRAINT [PK_etiket] PRIMARY KEY CLUSTERED 
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Nesnesi: Table [dbo].[kod_ornegi] Betik Tarihi: 24.12.2026 16:30:27 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[kod_ornegi](
	[id] [int] IDENTITY(1,1) NOT NULL,
	[makale_id] [int] NOT NULL,
	[dil] [nvarchar](40) NOT NULL,
	[baslik] [nvarchar](200) NOT NULL,
	[aciklama] [nvarchar](1000) NULL,
	[kod] [nvarchar](max) NOT NULL,
	[sira] [int] NOT NULL,
 CONSTRAINT [PK_kod_ornegi] PRIMARY KEY CLUSTERED 
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Nesnesi: Table [dbo].[konu] Betik Tarihi: 24.12.2026 16:30:27 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[konu](
	[id] [int] IDENTITY(1,1) NOT NULL,
	[ust_konu_id] [int] NULL,
	[ad] [nvarchar](150) NOT NULL,
	[slug] [nvarchar](200) NOT NULL,
	[aciklama] [nvarchar](1000) NULL,
	[gorsel] [nvarchar](500) NULL,
	[seo_baslik] [nvarchar](120) NULL,
	[seo_aciklama] [nvarchar](320) NULL,
 CONSTRAINT [PK_konu] PRIMARY KEY CLUSTERED 
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Nesnesi: Table [dbo].[konu_terim] Betik Tarihi: 24.12.2026 16:30:27 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[konu_terim](
	[konu_id] [int] NOT NULL,
	[terim_id] [int] NOT NULL,
 CONSTRAINT [PK_konu_terim] PRIMARY KEY CLUSTERED 
(
	[konu_id] ASC,
	[terim_id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Nesnesi: Table [dbo].[kullanici] Betik Tarihi: 24.12.2026 16:30:27 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[kullanici](
	[id] [int] IDENTITY(1,1) NOT NULL,
	[email] [nvarchar](255) NOT NULL,
	[sifre_ozet] [nvarchar](255) NOT NULL,
	[rol] [nvarchar](30) NOT NULL,
	[olusturma_tarihi] [datetime2](7) NOT NULL,
 CONSTRAINT [PK_kullanici] PRIMARY KEY CLUSTERED 
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Nesnesi: Table [dbo].[makale] Betik Tarihi: 24.12.2026 16:30:27 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[makale](
	[id] [int] IDENTITY(1,1) NOT NULL,
	[yazar_id] [int] NOT NULL,
	[konu_id] [int] NOT NULL,
	[baslik] [nvarchar](250) NOT NULL,
	[slug] [nvarchar](200) NOT NULL,
	[ozet] [nvarchar](600) NOT NULL,
	[icerik] [nvarchar](max) NOT NULL,
	[durum] [nvarchar](20) NOT NULL,
	[yayin_tarihi] [datetime2](7) NULL,
	[guncelleme_tarihi] [datetime2](7) NOT NULL,
	[seo_baslik] [nvarchar](120) NULL,
	[seo_aciklama] [nvarchar](320) NULL,
	[kapak_gorseli] [nvarchar](500) NULL,
 CONSTRAINT [PK_makale] PRIMARY KEY CLUSTERED 
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Nesnesi: Table [dbo].[makale_etiket] Betik Tarihi: 24.12.2026 16:30:27 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[makale_etiket](
	[makale_id] [int] NOT NULL,
	[etiket_id] [int] NOT NULL,
 CONSTRAINT [PK_makale_etiket] PRIMARY KEY CLUSTERED 
(
	[makale_id] ASC,
	[etiket_id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Nesnesi: Table [dbo].[makale_terim] Betik Tarihi: 24.12.2026 16:30:27 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[makale_terim](
	[makale_id] [int] NOT NULL,
	[terim_id] [int] NOT NULL,
 CONSTRAINT [PK_makale_terim] PRIMARY KEY CLUSTERED 
(
	[makale_id] ASC,
	[terim_id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Nesnesi: Table [dbo].[sss] Betik Tarihi: 24.12.2026 16:30:27 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[sss](
	[id] [int] IDENTITY(1,1) NOT NULL,
	[makale_id] [int] NOT NULL,
	[soru] [nvarchar](500) NOT NULL,
	[cevap] [nvarchar](max) NOT NULL,
	[sira] [int] NOT NULL,
 CONSTRAINT [PK_sss] PRIMARY KEY CLUSTERED 
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Nesnesi: Table [dbo].[terim] Betik Tarihi: 24.12.2026 16:30:27 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[terim](
	[id] [int] IDENTITY(1,1) NOT NULL,
	[ad] [nvarchar](150) NOT NULL,
	[slug] [nvarchar](200) NOT NULL,
	[kisa_tanim] [nvarchar](500) NOT NULL,
	[uzun_tanim] [nvarchar](max) NULL,
	[seo_baslik] [nvarchar](120) NULL,
	[seo_aciklama] [nvarchar](320) NULL,
 CONSTRAINT [PK_terim] PRIMARY KEY CLUSTERED 
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Nesnesi: Table [dbo].[yazar] Betik Tarihi: 24.12.2026 16:30:27 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[yazar](
	[id] [int] IDENTITY(1,1) NOT NULL,
	[profil_adi] [nvarchar](150) NOT NULL,
	[slug] [nvarchar](200) NOT NULL,
	[biyografi] [nvarchar](max) NULL,
	[profil_fotografi] [nvarchar](500) NULL,
	[sosyal_medya] [nvarchar](max) NULL,
 CONSTRAINT [PK_yazar] PRIMARY KEY CLUSTERED 
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
SET IDENTITY_INSERT [dbo].[etiket] ON 

INSERT [dbo].[etiket] ([id], [ad], [slug]) VALUES (1, N'performans', N'performans')
INSERT [dbo].[etiket] ([id], [ad], [slug]) VALUES (2, N'render', N'render')
INSERT [dbo].[etiket] ([id], [ad], [slug]) VALUES (3, N'nextjs', N'nextjs')
INSERT [dbo].[etiket] ([id], [ad], [slug]) VALUES (4, N'seo', N'seo')
INSERT [dbo].[etiket] ([id], [ad], [slug]) VALUES (5, N'schema', N'schema')
INSERT [dbo].[etiket] ([id], [ad], [slug]) VALUES (6, N'sql', N'sql')
INSERT [dbo].[etiket] ([id], [ad], [slug]) VALUES (7, N'react', N'react')
INSERT [dbo].[etiket] ([id], [ad], [slug]) VALUES (8, N'css', N'css')
INSERT [dbo].[etiket] ([id], [ad], [slug]) VALUES (9, N'api', N'api')
SET IDENTITY_INSERT [dbo].[etiket] OFF
GO
SET IDENTITY_INSERT [dbo].[kod_ornegi] ON 

INSERT [dbo].[kod_ornegi] ([id], [makale_id], [dil], [baslik], [aciklama], [kod], [sira]) VALUES (2, 5, N'sql', N'Yayındaki makaleleri listele', N'En yeni makaleler önce gelir.', N'SELECT baslik, yayin_tarihi
FROM makale
WHERE durum = N''yayinda''
ORDER BY yayin_tarihi DESC;', 1)
INSERT [dbo].[kod_ornegi] ([id], [makale_id], [dil], [baslik], [aciklama], [kod], [sira]) VALUES (2004, 1, N'tsx', N'app/makaleler/[slug]/page.tsx', N'Sayfa saatte bir arka planda yenilenir.', N'export const revalidate = 3600;

export default async function Page({ params }) {
  const makale = await getMakale(params.slug);
  return <Makale data={makale} />;
}', 1)
SET IDENTITY_INSERT [dbo].[kod_ornegi] OFF
GO
SET IDENTITY_INSERT [dbo].[konu] ON 

INSERT [dbo].[konu] ([id], [ust_konu_id], [ad], [slug], [aciklama], [gorsel], [seo_baslik], [seo_aciklama]) VALUES (1, NULL, N'Frontend', N'frontend', N'Arayüz geliştirme, render yöntemleri ve tarayıcı tarafı konuları.', NULL, N'Frontend Konuları', N'Next.js, React, CSS ve render yöntemleri hakkında makaleler.')
INSERT [dbo].[konu] ([id], [ust_konu_id], [ad], [slug], [aciklama], [gorsel], [seo_baslik], [seo_aciklama]) VALUES (2, NULL, N'Backend', N'backend', N'API tasarımı, sunucu tarafı mantık ve kimlik doğrulama.', NULL, N'Backend Konuları', N'API tasarımı ve sunucu tarafı geliştirme üzerine makaleler.')
INSERT [dbo].[konu] ([id], [ust_konu_id], [ad], [slug], [aciklama], [gorsel], [seo_baslik], [seo_aciklama]) VALUES (3, NULL, N'Veri tabanı', N'veri-tabani', N'İlişkisel veri tabanları, SQL ve veri modelleme.', NULL, N'Veri Tabanı Konuları', N'SQL ve veri modelleme üzerine makaleler.')
INSERT [dbo].[konu] ([id], [ust_konu_id], [ad], [slug], [aciklama], [gorsel], [seo_baslik], [seo_aciklama]) VALUES (4, NULL, N'SEO ve GEO', N'seo-ve-geo', N'Arama motoru ve yapay zekâ destekli arama optimizasyonu.', NULL, N'SEO ve GEO Konuları', N'SEO, GEO, Core Web Vitals ve yapılandırılmış veri üzerine makaleler.')
INSERT [dbo].[konu] ([id], [ust_konu_id], [ad], [slug], [aciklama], [gorsel], [seo_baslik], [seo_aciklama]) VALUES (5, 1, N'Next.js', N'nextjs', N'Next.js ile render ve yönlendirme.', NULL, NULL, NULL)
SET IDENTITY_INSERT [dbo].[konu] OFF
GO
INSERT [dbo].[konu_terim] ([konu_id], [terim_id]) VALUES (1, 1)
INSERT [dbo].[konu_terim] ([konu_id], [terim_id]) VALUES (1, 2)
INSERT [dbo].[konu_terim] ([konu_id], [terim_id]) VALUES (2, 3)
INSERT [dbo].[konu_terim] ([konu_id], [terim_id]) VALUES (4, 4)
INSERT [dbo].[konu_terim] ([konu_id], [terim_id]) VALUES (1, 5)
INSERT [dbo].[konu_terim] ([konu_id], [terim_id]) VALUES (4, 6)
INSERT [dbo].[konu_terim] ([konu_id], [terim_id]) VALUES (2, 7)
INSERT [dbo].[konu_terim] ([konu_id], [terim_id]) VALUES (1, 8)
GO

GO
SET IDENTITY_INSERT [dbo].[makale] ON 

INSERT [dbo].[makale] ([id], [yazar_id], [konu_id], [baslik], [slug], [ozet], [icerik], [durum], [yayin_tarihi], [guncelleme_tarihi], [seo_baslik], [seo_aciklama], [kapak_gorseli]) VALUES (1, 1, 1, N'Next.js''te SSR ve ISR farkı', N'nextjs-te-ssr-ve-isr-farki', N'SSR sayfayı her istekte sunucuda üretir, ISR ise üretilen sayfayı önbelleğe alıp belirli aralıklarla arka planda yeniler.', N'## Giriş
Next.js sayfaları farklı yöntemlerle üretebilir. Bu yazıda SSR ve ISR farkını inceliyoruz.

## SSR ve ISR
SSR''da sayfa her istekte sunucuda üretilir. ISR''de ise sayfa önbelleğe alınır ve belirli aralıklarla yenilenir.

## Sonuç
Sık değişmeyen içerik için ISR daha hızlı ve daha ucuzdur.', N'yayinda', CAST(N'2026-10-12T09:00:00.0000000' AS DateTime2), CAST(N'2026-12-23T22:51:55.2949758' AS DateTime2), N'Next.js''te SSR ve ISR farkı', N'SSR ve ISR yöntemlerinin farkını, hangi durumda hangisinin seçileceğini öğrenin.', NULL)
INSERT [dbo].[makale] ([id], [yazar_id], [konu_id], [baslik], [slug], [ozet], [icerik], [durum], [yayin_tarihi], [guncelleme_tarihi], [seo_baslik], [seo_aciklama], [kapak_gorseli]) VALUES (2, 2, 4, N'Core Web Vitals nedir?', N'core-web-vitals-nedir', N'Core Web Vitals, Google''ın sayfa deneyimini LCP, INP ve CLS metrikleriyle ölçtüğü bir metrik grubudur.', N'## LCP
En büyük içerik öğesinin yüklenme süresidir. İyi değer 2,5 saniye veya altıdır.

## INP
Etkileşime yanıt süresidir. İyi değer 200 ms veya altıdır.

## CLS
Düzen kaymasıdır. İyi değer 0,1 veya altıdır.', N'yayinda', CAST(N'2026-10-08T09:00:00.0000000' AS DateTime2), CAST(N'2026-10-08T09:00:00.0000000' AS DateTime2), N'Core Web Vitals nedir?', N'LCP, INP ve CLS metriklerinin ne ölçtüğünü ve nasıl iyileştirileceğini öğrenin.', NULL)
INSERT [dbo].[makale] ([id], [yazar_id], [konu_id], [baslik], [slug], [ozet], [icerik], [durum], [yayin_tarihi], [guncelleme_tarihi], [seo_baslik], [seo_aciklama], [kapak_gorseli]) VALUES (3, 3, 2, N'API tasarımına giriş', N'api-tasarimina-giris', N'İyi bir API; tutarlı adresler, doğru HTTP yöntemleri ve anlaşılır hata yanıtları ile tasarlanır.', N'## Kaynak odaklı adresler
Adresler eylem değil kaynak adı içermelidir, örneğin /api/makaleler.

## HTTP yöntemleri
GET okur, POST oluşturur, PUT günceller, DELETE siler.', N'yayinda', CAST(N'2026-10-05T09:00:00.0000000' AS DateTime2), CAST(N'2026-10-05T09:00:00.0000000' AS DateTime2), N'API tasarımına giriş', N'REST API tasarımında adres yapısı, HTTP yöntemleri ve hata yönetimi.', NULL)
INSERT [dbo].[makale] ([id], [yazar_id], [konu_id], [baslik], [slug], [ozet], [icerik], [durum], [yayin_tarihi], [guncelleme_tarihi], [seo_baslik], [seo_aciklama], [kapak_gorseli]) VALUES (4, 4, 1, N'CSS düzen mantığı', N'css-duzen-mantigi', N'Modern CSS düzeni Flexbox ve Grid üzerine kuruludur; biri tek eksende, diğeri iki eksende yerleşim sağlar.', N'## Flexbox
Tek eksenli düzenler için uygundur.

## Grid
Satır ve sütunlu iki eksenli düzenler için uygundur.', N'yayinda', CAST(N'2026-10-02T09:00:00.0000000' AS DateTime2), CAST(N'2026-10-02T09:00:00.0000000' AS DateTime2), N'CSS düzen mantığı', N'Flexbox ve Grid ile sayfa düzeni kurmanın temel mantığı.', NULL)
INSERT [dbo].[makale] ([id], [yazar_id], [konu_id], [baslik], [slug], [ozet], [icerik], [durum], [yayin_tarihi], [guncelleme_tarihi], [seo_baslik], [seo_aciklama], [kapak_gorseli]) VALUES (5, 5, 3, N'SQL sorgu yapısı', N'sql-sorgu-yapisi', N'Bir SQL sorgusu SELECT, FROM, WHERE, GROUP BY ve ORDER BY gibi ifadelerden oluşur ve belirli bir sırayla işlenir.', N'## Temel yapı
SELECT ile alanlar seçilir, FROM ile tablo belirtilir, WHERE ile satırlar filtrelenir.

## Birleştirme
JOIN ile ilişkili tablolar birleştirilir.', N'yayinda', CAST(N'2026-09-28T09:00:00.0000000' AS DateTime2), CAST(N'2026-09-28T09:00:00.0000000' AS DateTime2), N'SQL sorgu yapısı', N'SELECT, WHERE ve JOIN ile temel SQL sorgusu yazmayı öğrenin.', NULL)
INSERT [dbo].[makale] ([id], [yazar_id], [konu_id], [baslik], [slug], [ozet], [icerik], [durum], [yayin_tarihi], [guncelleme_tarihi], [seo_baslik], [seo_aciklama], [kapak_gorseli]) VALUES (6, 1, 4, N'JSON-LD ile yapılandırılmış veri', N'json-ld-ile-yapilandirilmis-veri', N'JSON-LD, Schema.org verisini sayfaya gömerek arama motorlarının ve yapay zekâ sistemlerinin içeriği doğrudan anlamasını sağlar.', N'## Neden JSON-LD?
İçeriğin türünü (makale, SSS, terim) ve ilişkilerini makinelere açıkça bildirir.

## Hangi türler?
Article, FAQPage, DefinedTerm ve BreadcrumbList sık kullanılır.', N'yayinda', CAST(N'2026-09-24T09:00:00.0000000' AS DateTime2), CAST(N'2026-09-24T09:00:00.0000000' AS DateTime2), N'JSON-LD ile yapılandırılmış veri', N'JSON-LD nedir, hangi Schema.org türleri bir içerik platformunda kullanılır?', NULL)
INSERT [dbo].[makale] ([id], [yazar_id], [konu_id], [baslik], [slug], [ozet], [icerik], [durum], [yayin_tarihi], [guncelleme_tarihi], [seo_baslik], [seo_aciklama], [kapak_gorseli]) VALUES (7, 2, 1, N'React ile ilk adım', N'react-ile-ilk-adim', N'React, arayüzü bileşenlere bölerek geliştirmeyi sağlayan bir JavaScript kütüphanesidir.', N'## Bileşenler
Arayüz, yeniden kullanılabilir küçük parçalara bölünür.

## Durum
useState ile bileşenin durumu tutulur.', N'yayinda', CAST(N'2026-09-18T09:00:00.0000000' AS DateTime2), CAST(N'2026-09-18T09:00:00.0000000' AS DateTime2), N'React ile ilk adım', N'React bileşenleri ve durum yönetimine giriş.', NULL)
INSERT [dbo].[makale] ([id], [yazar_id], [konu_id], [baslik], [slug], [ozet], [icerik], [durum], [yayin_tarihi], [guncelleme_tarihi], [seo_baslik], [seo_aciklama], [kapak_gorseli]) VALUES (8, 4, 4, N'Görsel optimizasyonu ve lazy loading', N'gorsel-optimizasyonu-ve-lazy-loading', N'Görselleri modern formatlarda ve doğru boyutta sunmak, ilk ekran dışındakileri geç yüklemek LCP ve CLS değerlerini iyileştirir.', N'## Format ve boyut
WebP veya AVIF kullanın, görselin genişlik ve yüksekliğini belirtin.

## Lazy loading
İlk ekrandaki LCP görseli geç yüklenmemelidir.', N'yayinda', CAST(N'2026-09-10T09:00:00.0000000' AS DateTime2), CAST(N'2026-09-10T09:00:00.0000000' AS DateTime2), N'Görsel optimizasyonu ve lazy loading', N'Görselleri optimize ederek LCP ve CLS değerlerini iyileştirme.', NULL)
INSERT [dbo].[makale] ([id], [yazar_id], [konu_id], [baslik], [slug], [ozet], [icerik], [durum], [yayin_tarihi], [guncelleme_tarihi], [seo_baslik], [seo_aciklama], [kapak_gorseli]) VALUES (9, 1, 1, N'Hydration hataları neden olur?', N'hydration-hatalari-neden-olur', N'Hydration hatası, sunucuda üretilen HTML ile tarayıcıda üretilen çıktının birbiriyle uyuşmaması durumunda oluşur.', N'## Yaygın nedenler
Tarih ve rastgele değer kullanımı, tarayıcıya özel API''ler ve geçersiz HTML yapısı.', N'yayinda', CAST(N'2026-09-02T09:00:00.0000000' AS DateTime2), CAST(N'2026-09-02T09:00:00.0000000' AS DateTime2), N'Hydration hataları neden olur?', N'Next.js ve React''te hydration hatalarının yaygın nedenleri.', NULL)
INSERT [dbo].[makale] ([id], [yazar_id], [konu_id], [baslik], [slug], [ozet], [icerik], [durum], [yayin_tarihi], [guncelleme_tarihi], [seo_baslik], [seo_aciklama], [kapak_gorseli]) VALUES (10, 3, 2, N'CORS nedir ve nasıl ayarlanır?', N'cors-nedir-ve-nasil-ayarlanir', N'CORS, farklı kaynaktaki bir arayüzün API''ye erişimine izin veren tarayıcı mekanizmasıdır.', N'Taslak içerik.', N'taslak', NULL, CAST(N'2026-10-25T09:00:00.0000000' AS DateTime2), NULL, NULL, NULL)
SET IDENTITY_INSERT [dbo].[makale] OFF
GO
INSERT [dbo].[makale_etiket] ([makale_id], [etiket_id]) VALUES (1, 1)
INSERT [dbo].[makale_etiket] ([makale_id], [etiket_id]) VALUES (2, 1)
INSERT [dbo].[makale_etiket] ([makale_id], [etiket_id]) VALUES (8, 1)
INSERT [dbo].[makale_etiket] ([makale_id], [etiket_id]) VALUES (1, 2)
INSERT [dbo].[makale_etiket] ([makale_id], [etiket_id]) VALUES (9, 2)
INSERT [dbo].[makale_etiket] ([makale_id], [etiket_id]) VALUES (1, 3)
INSERT [dbo].[makale_etiket] ([makale_id], [etiket_id]) VALUES (9, 3)
INSERT [dbo].[makale_etiket] ([makale_id], [etiket_id]) VALUES (2, 4)
INSERT [dbo].[makale_etiket] ([makale_id], [etiket_id]) VALUES (6, 4)
INSERT [dbo].[makale_etiket] ([makale_id], [etiket_id]) VALUES (8, 4)
INSERT [dbo].[makale_etiket] ([makale_id], [etiket_id]) VALUES (6, 5)
INSERT [dbo].[makale_etiket] ([makale_id], [etiket_id]) VALUES (5, 6)
INSERT [dbo].[makale_etiket] ([makale_id], [etiket_id]) VALUES (7, 7)
INSERT [dbo].[makale_etiket] ([makale_id], [etiket_id]) VALUES (9, 7)
INSERT [dbo].[makale_etiket] ([makale_id], [etiket_id]) VALUES (4, 8)
INSERT [dbo].[makale_etiket] ([makale_id], [etiket_id]) VALUES (3, 9)
GO
INSERT [dbo].[makale_terim] ([makale_id], [terim_id]) VALUES (1, 1)
INSERT [dbo].[makale_terim] ([makale_id], [terim_id]) VALUES (7, 1)
INSERT [dbo].[makale_terim] ([makale_id], [terim_id]) VALUES (9, 1)
INSERT [dbo].[makale_terim] ([makale_id], [terim_id]) VALUES (1, 2)
INSERT [dbo].[makale_terim] ([makale_id], [terim_id]) VALUES (3, 3)
INSERT [dbo].[makale_terim] ([makale_id], [terim_id]) VALUES (2, 4)
INSERT [dbo].[makale_terim] ([makale_id], [terim_id]) VALUES (8, 4)
INSERT [dbo].[makale_terim] ([makale_id], [terim_id]) VALUES (4, 5)
INSERT [dbo].[makale_terim] ([makale_id], [terim_id]) VALUES (6, 6)
INSERT [dbo].[makale_terim] ([makale_id], [terim_id]) VALUES (3, 7)
INSERT [dbo].[makale_terim] ([makale_id], [terim_id]) VALUES (10, 7)
INSERT [dbo].[makale_terim] ([makale_id], [terim_id]) VALUES (1, 8)
INSERT [dbo].[makale_terim] ([makale_id], [terim_id]) VALUES (9, 8)
GO
SET IDENTITY_INSERT [dbo].[sss] ON 

INSERT [dbo].[sss] ([id], [makale_id], [soru], [cevap], [sira]) VALUES (5, 2, N'Core Web Vitals hangi metriklerden oluşur?', N'LCP, INP ve CLS metriklerinden oluşur.', 1)
INSERT [dbo].[sss] ([id], [makale_id], [soru], [cevap], [sira]) VALUES (6, 2, N'İyi LCP değeri nedir?', N'2,5 saniye veya altı.', 2)
INSERT [dbo].[sss] ([id], [makale_id], [soru], [cevap], [sira]) VALUES (7, 3, N'API adresleri neden kaynak adı içermeli?', N'Çünkü eylemi HTTP yöntemi belirtir; adres yalnızca neyle çalışıldığını gösterir.', 1)
INSERT [dbo].[sss] ([id], [makale_id], [soru], [cevap], [sira]) VALUES (2010, 1, N'SSR ile ISR arasındaki fark nedir?', N'SSR sayfayı her istekte sunucuda üretir; ISR üretilmiş sayfayı önbellekten sunup belirli aralıklarla yeniler.', 1)
INSERT [dbo].[sss] ([id], [makale_id], [soru], [cevap], [sira]) VALUES (2011, 1, N'ISR her istekte sunucuda çalışır mı?', N'Hayır. Sayfa önbellekten sunulur; yenileme süresi dolduğunda arka planda yeniden üretilir.', 2)
INSERT [dbo].[sss] ([id], [makale_id], [soru], [cevap], [sira]) VALUES (2012, 1, N'Hangi durumda SSG seçilmeli?', N'İçerik nadiren değişiyorsa ve her kullanıcı için aynıysa SSG uygundur.', 3)
INSERT [dbo].[sss] ([id], [makale_id], [soru], [cevap], [sira]) VALUES (2013, 1, N'ISR''de önbellek ne zaman yenilenir?', N'Revalidate süresi dolduktan sonra gelen ilk istekle arka planda yenileme başlar.', 4)
SET IDENTITY_INSERT [dbo].[sss] OFF
GO
SET IDENTITY_INSERT [dbo].[terim] ON 

INSERT [dbo].[terim] ([id], [ad], [slug], [kisa_tanim], [uzun_tanim], [seo_baslik], [seo_aciklama]) VALUES (1, N'SSR', N'ssr', N'SSR, bir sayfanın HTML çıktısının her istekte sunucuda üretilip tarayıcıya hazır olarak gönderilmesidir.', N'Sunucu taraflı render (SSR) yönteminde sayfa her istekte sunucuda oluşturulur. İçerik ilk HTML yanıtında bulunduğu için arama motorları ve yapay zekâ botları sayfayı JavaScript çalıştırmadan okuyabilir. Bedeli, her istekte sunucu ve veri tabanı yanıt süresine bağlı olmasıdır.', NULL, NULL)
INSERT [dbo].[terim] ([id], [ad], [slug], [kisa_tanim], [uzun_tanim], [seo_baslik], [seo_aciklama]) VALUES (2, N'ISR', N'isr', N'ISR, statik olarak üretilmiş bir sayfanın belirli aralıklarla veya istek üzerine arka planda yeniden üretilmesidir.', N'Artımlı statik yenileme (ISR), SSG''nin hızını korurken içeriğin güncel kalmasını sağlar. Sayfa önbellekten sunulur, belirlenen süre dolunca arka planda yeniden üretilir.', NULL, NULL)
INSERT [dbo].[terim] ([id], [ad], [slug], [kisa_tanim], [uzun_tanim], [seo_baslik], [seo_aciklama]) VALUES (3, N'API', N'api', N'API, yazılımların birbiriyle veri alışverişi yapmasını sağlayan arayüzdür.', N'Uygulama programlama arayüzü (API), bir yazılımın sunduğu işlevlere diğer yazılımların tanımlı kurallarla erişmesini sağlar. Bu projede Next.js arayüzü, ASP.NET Core API üzerinden veri tabanına erişir.', NULL, NULL)
INSERT [dbo].[terim] ([id], [ad], [slug], [kisa_tanim], [uzun_tanim], [seo_baslik], [seo_aciklama]) VALUES (4, N'Core Web Vitals', N'core-web-vitals', N'Core Web Vitals, Google''ın kullanıcı deneyimini ölçmek için kullandığı LCP, INP ve CLS metrikleridir.', N'LCP yükleme hızını, INP etkileşime yanıt süresini, CLS ise görsel kararlılığı ölçer. İyi sayılması için üç metriğin de gerçek kullanıcıların %75''inde eşik değerlerini sağlaması gerekir.', NULL, NULL)
INSERT [dbo].[terim] ([id], [ad], [slug], [kisa_tanim], [uzun_tanim], [seo_baslik], [seo_aciklama]) VALUES (5, N'CSS', N'css', N'CSS, web sayfalarının görünümünü ve düzenini tanımlayan stil dilidir.', N'Basamaklı stil sayfaları (CSS) renk, yazı tipi, boşluk ve yerleşim gibi görsel özellikleri belirler. Flexbox ve Grid modern sayfa düzeninin temelidir.', NULL, NULL)
INSERT [dbo].[terim] ([id], [ad], [slug], [kisa_tanim], [uzun_tanim], [seo_baslik], [seo_aciklama]) VALUES (6, N'JSON-LD', N'json-ld', N'JSON-LD, Schema.org verisini JSON biçiminde sayfaya gömen yapılandırılmış veri formatıdır.', N'Arama motorları ve yapay zekâ sistemleri, JSON-LD sayesinde sayfadaki makale, yazar, SSS ve terim gibi varlıkları ve aralarındaki ilişkileri doğrudan okuyabilir.', NULL, NULL)
INSERT [dbo].[terim] ([id], [ad], [slug], [kisa_tanim], [uzun_tanim], [seo_baslik], [seo_aciklama]) VALUES (7, N'CORS', N'cors', N'CORS, bir web uygulamasının farklı bir kaynaktan (origin) veri istemesine tarayıcının izin verip vermeyeceğini belirleyen mekanizmadır.', N'Farklı adreste çalışan arayüz ve API arasında, API''nin hangi kaynaklara izin verdiğini belirten HTTP başlıklarıyla çalışır.', NULL, NULL)
INSERT [dbo].[terim] ([id], [ad], [slug], [kisa_tanim], [uzun_tanim], [seo_baslik], [seo_aciklama]) VALUES (8, N'Hydration', N'hydration', N'Hydration, sunucuda üretilmiş HTML''in tarayıcıda JavaScript ile etkileşimli hale getirilmesidir.', N'Sunucudan gelen statik HTML''e olay dinleyicileri bağlanır. Sunucu ve istemci çıktısı uyuşmazsa hydration hatası oluşur.', NULL, NULL)
SET IDENTITY_INSERT [dbo].[terim] OFF
GO
SET IDENTITY_INSERT [dbo].[yazar] ON 

INSERT [dbo].[yazar] ([id], [profil_adi], [slug], [biyografi], [profil_fotografi], [sosyal_medya]) VALUES (1, N'Deniz Yılmaz', N'deniz-yilmaz', N'Frontend geliştirici. Next.js, render stratejileri ve yapılandırılmış veri üzerine yazıyor.', NULL, NULL)
INSERT [dbo].[yazar] ([id], [profil_adi], [slug], [biyografi], [profil_fotografi], [sosyal_medya]) VALUES (2, N'Yusuf Yıldız', N'yusuf-yildiz', N'Web performansı ve arama motoru optimizasyonu üzerine çalışıyor.', NULL, NULL)
INSERT [dbo].[yazar] ([id], [profil_adi], [slug], [biyografi], [profil_fotografi], [sosyal_medya]) VALUES (3, N'Yaren Arslan', N'yaren-arslan', N'Bilgisayar mühendisliği öğrencisi. Backend ve API tasarımı yazıyor.', NULL, NULL)
INSERT [dbo].[yazar] ([id], [profil_adi], [slug], [biyografi], [profil_fotografi], [sosyal_medya]) VALUES (4, N'Merve Taş', N'merve-tas', N'Arayüz geliştirici. CSS, erişilebilirlik ve görsel optimizasyonu yazıyor.', NULL, NULL)
INSERT [dbo].[yazar] ([id], [profil_adi], [slug], [biyografi], [profil_fotografi], [sosyal_medya]) VALUES (5, N'Erdem Aydın', N'erdem-aydin', N'Veri tabanı ve SQL üzerine içerik üretiyor.', NULL, NULL)
SET IDENTITY_INSERT [dbo].[yazar] OFF
GO
SET ANSI_PADDING ON
GO
/****** Nesnesi: Index [UQ_etiket_slug] Betik Tarihi: 24.12.2026 16:30:27 ******/
ALTER TABLE [dbo].[etiket] ADD  CONSTRAINT [UQ_etiket_slug] UNIQUE NONCLUSTERED 
(
	[slug] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, IGNORE_DUP_KEY = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Nesnesi: Index [IX_kod_ornegi_makale] Betik Tarihi: 24.12.2026 16:30:27 ******/
CREATE NONCLUSTERED INDEX [IX_kod_ornegi_makale] ON [dbo].[kod_ornegi]
(
	[makale_id] ASC,
	[sira] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Nesnesi: Index [UQ_konu_slug] Betik Tarihi: 24.12.2026 16:30:27 ******/
ALTER TABLE [dbo].[konu] ADD  CONSTRAINT [UQ_konu_slug] UNIQUE NONCLUSTERED 
(
	[slug] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, IGNORE_DUP_KEY = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Nesnesi: Index [IX_konu_ust_konu] Betik Tarihi: 24.12.2026 16:30:27 ******/
CREATE NONCLUSTERED INDEX [IX_konu_ust_konu] ON [dbo].[konu]
(
	[ust_konu_id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Nesnesi: Index [IX_konu_terim_terim] Betik Tarihi: 24.12.2026 16:30:27 ******/
CREATE NONCLUSTERED INDEX [IX_konu_terim_terim] ON [dbo].[konu_terim]
(
	[terim_id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Nesnesi: Index [UQ_kullanici_email] Betik Tarihi: 24.12.2026 16:30:27 ******/
ALTER TABLE [dbo].[kullanici] ADD  CONSTRAINT [UQ_kullanici_email] UNIQUE NONCLUSTERED 
(
	[email] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, IGNORE_DUP_KEY = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Nesnesi: Index [UQ_makale_slug] Betik Tarihi: 24.12.2026 16:30:27 ******/
ALTER TABLE [dbo].[makale] ADD  CONSTRAINT [UQ_makale_slug] UNIQUE NONCLUSTERED 
(
	[slug] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, IGNORE_DUP_KEY = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Nesnesi: Index [IX_makale_durum_tarih] Betik Tarihi: 24.12.2026 16:30:27 ******/
CREATE NONCLUSTERED INDEX [IX_makale_durum_tarih] ON [dbo].[makale]
(
	[durum] ASC,
	[yayin_tarihi] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Nesnesi: Index [IX_makale_konu] Betik Tarihi: 24.12.2026 16:30:27 ******/
CREATE NONCLUSTERED INDEX [IX_makale_konu] ON [dbo].[makale]
(
	[konu_id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Nesnesi: Index [IX_makale_yazar] Betik Tarihi: 24.12.2026 16:30:27 ******/
CREATE NONCLUSTERED INDEX [IX_makale_yazar] ON [dbo].[makale]
(
	[yazar_id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Nesnesi: Index [IX_makale_etiket_etiket] Betik Tarihi: 24.12.2026 16:30:27 ******/
CREATE NONCLUSTERED INDEX [IX_makale_etiket_etiket] ON [dbo].[makale_etiket]
(
	[etiket_id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Nesnesi: Index [IX_makale_terim_terim] Betik Tarihi: 24.12.2026 16:30:27 ******/
CREATE NONCLUSTERED INDEX [IX_makale_terim_terim] ON [dbo].[makale_terim]
(
	[terim_id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Nesnesi: Index [IX_sss_makale] Betik Tarihi: 24.12.2026 16:30:27 ******/
CREATE NONCLUSTERED INDEX [IX_sss_makale] ON [dbo].[sss]
(
	[makale_id] ASC,
	[sira] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Nesnesi: Index [UQ_terim_slug] Betik Tarihi: 24.12.2026 16:30:27 ******/
ALTER TABLE [dbo].[terim] ADD  CONSTRAINT [UQ_terim_slug] UNIQUE NONCLUSTERED 
(
	[slug] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, IGNORE_DUP_KEY = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Nesnesi: Index [UQ_yazar_slug] Betik Tarihi: 24.12.2026 16:30:27 ******/
ALTER TABLE [dbo].[yazar] ADD  CONSTRAINT [UQ_yazar_slug] UNIQUE NONCLUSTERED 
(
	[slug] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, IGNORE_DUP_KEY = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
ALTER TABLE [dbo].[kod_ornegi] ADD  CONSTRAINT [DF_kod_ornegi_sira]  DEFAULT ((0)) FOR [sira]
GO
ALTER TABLE [dbo].[kullanici] ADD  CONSTRAINT [DF_kullanici_olusturma]  DEFAULT (sysutcdatetime()) FOR [olusturma_tarihi]
GO
ALTER TABLE [dbo].[makale] ADD  CONSTRAINT [DF_makale_durum]  DEFAULT (N'taslak') FOR [durum]
GO
ALTER TABLE [dbo].[makale] ADD  CONSTRAINT [DF_makale_guncelleme]  DEFAULT (sysutcdatetime()) FOR [guncelleme_tarihi]
GO
ALTER TABLE [dbo].[sss] ADD  CONSTRAINT [DF_sss_sira]  DEFAULT ((0)) FOR [sira]
GO
ALTER TABLE [dbo].[kod_ornegi]  WITH CHECK ADD  CONSTRAINT [FK_kod_ornegi_makale] FOREIGN KEY([makale_id])
REFERENCES [dbo].[makale] ([id])
ON DELETE CASCADE
GO
ALTER TABLE [dbo].[kod_ornegi] CHECK CONSTRAINT [FK_kod_ornegi_makale]
GO
ALTER TABLE [dbo].[konu]  WITH CHECK ADD  CONSTRAINT [FK_konu_ust_konu] FOREIGN KEY([ust_konu_id])
REFERENCES [dbo].[konu] ([id])
GO
ALTER TABLE [dbo].[konu] CHECK CONSTRAINT [FK_konu_ust_konu]
GO
ALTER TABLE [dbo].[konu_terim]  WITH CHECK ADD  CONSTRAINT [FK_konu_terim_konu] FOREIGN KEY([konu_id])
REFERENCES [dbo].[konu] ([id])
ON DELETE CASCADE
GO
ALTER TABLE [dbo].[konu_terim] CHECK CONSTRAINT [FK_konu_terim_konu]
GO
ALTER TABLE [dbo].[konu_terim]  WITH CHECK ADD  CONSTRAINT [FK_konu_terim_terim] FOREIGN KEY([terim_id])
REFERENCES [dbo].[terim] ([id])
ON DELETE CASCADE
GO
ALTER TABLE [dbo].[konu_terim] CHECK CONSTRAINT [FK_konu_terim_terim]
GO
ALTER TABLE [dbo].[makale]  WITH CHECK ADD  CONSTRAINT [FK_makale_konu] FOREIGN KEY([konu_id])
REFERENCES [dbo].[konu] ([id])
GO
ALTER TABLE [dbo].[makale] CHECK CONSTRAINT [FK_makale_konu]
GO
ALTER TABLE [dbo].[makale]  WITH CHECK ADD  CONSTRAINT [FK_makale_yazar] FOREIGN KEY([yazar_id])
REFERENCES [dbo].[yazar] ([id])
GO
ALTER TABLE [dbo].[makale] CHECK CONSTRAINT [FK_makale_yazar]
GO
ALTER TABLE [dbo].[makale_etiket]  WITH CHECK ADD  CONSTRAINT [FK_makale_etiket_etiket] FOREIGN KEY([etiket_id])
REFERENCES [dbo].[etiket] ([id])
ON DELETE CASCADE
GO
ALTER TABLE [dbo].[makale_etiket] CHECK CONSTRAINT [FK_makale_etiket_etiket]
GO
ALTER TABLE [dbo].[makale_etiket]  WITH CHECK ADD  CONSTRAINT [FK_makale_etiket_makale] FOREIGN KEY([makale_id])
REFERENCES [dbo].[makale] ([id])
ON DELETE CASCADE
GO
ALTER TABLE [dbo].[makale_etiket] CHECK CONSTRAINT [FK_makale_etiket_makale]
GO
ALTER TABLE [dbo].[makale_terim]  WITH CHECK ADD  CONSTRAINT [FK_makale_terim_makale] FOREIGN KEY([makale_id])
REFERENCES [dbo].[makale] ([id])
ON DELETE CASCADE
GO
ALTER TABLE [dbo].[makale_terim] CHECK CONSTRAINT [FK_makale_terim_makale]
GO
ALTER TABLE [dbo].[makale_terim]  WITH CHECK ADD  CONSTRAINT [FK_makale_terim_terim] FOREIGN KEY([terim_id])
REFERENCES [dbo].[terim] ([id])
ON DELETE CASCADE
GO
ALTER TABLE [dbo].[makale_terim] CHECK CONSTRAINT [FK_makale_terim_terim]
GO
ALTER TABLE [dbo].[sss]  WITH CHECK ADD  CONSTRAINT [FK_sss_makale] FOREIGN KEY([makale_id])
REFERENCES [dbo].[makale] ([id])
ON DELETE CASCADE
GO
ALTER TABLE [dbo].[sss] CHECK CONSTRAINT [FK_sss_makale]
GO
ALTER TABLE [dbo].[konu]  WITH CHECK ADD  CONSTRAINT [CK_konu_kendi_ust] CHECK  (([ust_konu_id] IS NULL OR [ust_konu_id]<>[id]))
GO
ALTER TABLE [dbo].[konu] CHECK CONSTRAINT [CK_konu_kendi_ust]
GO
ALTER TABLE [dbo].[kullanici]  WITH CHECK ADD  CONSTRAINT [CK_kullanici_rol] CHECK  (([rol]=N'yazar' OR [rol]=N'admin'))
GO
ALTER TABLE [dbo].[kullanici] CHECK CONSTRAINT [CK_kullanici_rol]
GO
ALTER TABLE [dbo].[makale]  WITH CHECK ADD  CONSTRAINT [CK_makale_durum] CHECK  (([durum]=N'yayinda' OR [durum]=N'taslak'))
GO
ALTER TABLE [dbo].[makale] CHECK CONSTRAINT [CK_makale_durum]
GO
