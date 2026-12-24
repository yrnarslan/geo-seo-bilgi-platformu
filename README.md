# Bilgi Pusulası

Web, SEO ve yazılım konularında kısa makaleler, sıkça sorulan sorular ve terim sözlüğü olan bir bilgi sitesi. Staj projesi olarak yaptım. Amaç, hem Google gibi arama motorlarının hem de ChatGPT ve Perplexity gibi yapay zeka araçlarının siteyi kolay anlayıp kaynak gösterebilmesi. Yani SEO ve GEO uyumu.

Canlı site: https://geo-seo-bilgi-platformu.vercel.app

API: https://bilgiplatformu-api.runasp.net

## İçindekiler

- [Kullandığım teknolojiler](#kullandığım-teknolojiler)
- [Nasıl çalışıyor](#nasıl-çalışıyor)
- [Klasörler](#klasörler)
- [Alınan kararlar](#alınan-kararlar)
- [Kurulum](#kurulum)
- [API uç noktaları](#api-uç-noktaları)
- [SEO ve GEO için yaptıklarım](#seo-ve-geo-için-yaptıklarım)
- [Performans](#performans)
- [Yayına alma](#yayına-alma)
- [Güvenlik](#güvenlik)

## Kullandığım teknolojiler

- Frontend: Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, react-markdown
- Backend: ASP.NET Core 8 Web API, Entity Framework Core 8, JWT ile giriş, BCrypt ile şifre özetleme, Swagger
- Veritabanı: Microsoft SQL Server
- Yayın: frontend Vercel'de, API ve veritabanı MonsterASP.NET'te

## Nasıl çalışıyor

Tarayıcı ya da arama botu Next.js sitesine gelir. Next.js sayfaları sunucuda hazırlar ve içeriği .NET API'sinden alır. API de veriyi SQL Server'dan okur. Yönetim panelinde yapılan işlemler JWT ile korunan admin uç noktalarından geçer.

Sayfalar ISR ile üretiliyor. Önceden hazırlanıyorlar ve 60 saniyede bir yenileniyorlar. Böylece sayfalar hızlı açılıyor, yeni eklenen içerik de kısa sürede görünüyor.

## Klasörler

Ana klasörde backend var:

- Controllers: API denetleyicileri, genel okuma ve admin işlemleri
- Services: iş mantığı
- Entities: veritabanı tabloları. Makale, Konu, Terim, Etiket, Yazar, Sss, KodOrnegi ve Kullanici
- Dto: istek ve yanıt modelleri
- Data: AppDbContext ve AdminSeeder
- database: tabloları ve örnek veriyi oluşturan bilgi-platformu.sql dosyası
- Program.cs: servis kayıtları, CORS, JWT ve Swagger ayarları

frontend klasöründe Next.js uygulaması var. src/app içinde sayfalar, sitemap.ts, robots.ts ve llms.txt bulunuyor. src/components ortak bileşenleri, src/lib API yardımcılarını içeriyor.

## Alınan kararlar

- Backend ile frontend ayrı. İçerik yönetimi ve giriş işlemleri API'de, görünüm ve SEO Next.js'te.
- Adresler okunabilir olsun diye slug kullanıyorum, örneğin /makaleler/core-web-vitals-nedir. Slug başlıktan otomatik üretiliyor.
- JSON-LD verisini sayfanın kendi verisinden sunucuda üretiyorum. Böylece sayfada görünen içerikle şema aynı oluyor.
- Veritabanı sıralaması Turkish_CI_AS. Aramada büyük küçük harf ve Türkçe harf farkına takılmasın diye Latin1_General_100_CI_AI kullandım. Mesela api yazınca API terimi bulunuyor.
- Gizli bilgiler repoda yok. Bağlantı dizesi, JWT anahtarı ve admin şifresi ayarlardan okunuyor.

## Kurulum

Gerekenler: .NET 8 SDK, Node.js 20 veya üstü, SQL Server Express ve SSMS.

### 1. Veritabanı

Önce boş bir veritabanı açıyorum. Sıralamanın Turkish_CI_AS olması önemli, arama buna göre çalışıyor.

CREATE DATABASE BilgiPlatformu COLLATE Turkish_CI_AS;

Sonra database klasöründeki bilgi-platformu.sql dosyasını SSMS'te açıp bu veritabanında çalıştırıyorum. Dosya 11 tabloyu ve örnek içeriği oluşturuyor. Admin kullanıcısı dosyada yok, onu API ilk açılışta ayarlardan oluşturuyor.

### 2. Backend

Proje ana klasöründe gizli ayarları user-secrets ile veriyorum. Değerleri kendine göre değiştir.

dotnet user-secrets set "ConnectionStrings:Default" "Server=localhost\SQLEXPRESS;Database=BilgiPlatformu;Trusted_Connection=True;TrustServerCertificate=True"

dotnet user-secrets set "Jwt:Key" "en-az-32-karakterlik-rastgele-bir-anahtar"

dotnet user-secrets set "Admin:Email" "admin@ornek.com"

dotnet user-secrets set "Admin:Password" "bir-sifre-sec"

Sonra çalıştırıyorum.

dotnet run

API http://localhost:5111 adresinde açılıyor. Geliştirme ortamında Swagger arayüzü /swagger adresinde.

Kullanılan ayarlar şunlar:

- ConnectionStrings:Default: SQL Server bağlantısı
- Jwt:Key, Jwt:Issuer ve Jwt:Audience: JWT ayarları
- Jwt:SureDakika: oturum süresi, varsayılan 120 dakika
- Cors:Origins: izin verilen frontend adresleri, virgülle ayrılıyor. Verilmezse sadece http://localhost:3000 geçerli
- Admin:Email ve Admin:Password: ilk admin hesabı. Veritabanında hiç admin yoksa uygulama açılırken bunlarla oluşturuluyor

Bu ayarlar user-secrets, ortam değişkeni ya da appsettings dosyalarıyla verilebilir.

### 3. Frontend

frontend klasörüne girip paketleri yüklüyorum.

cd frontend

npm install

frontend klasöründe .env.local dosyası oluşturuyorum ve içine şunları yazıyorum.

NEXT_PUBLIC_API_URL=http://localhost:5111

NEXT_PUBLIC_SITE_URL=http://localhost:3000

Sonra çalıştırıyorum.

npm run dev

Site http://localhost:3000 adresinde açılıyor. Yönetim paneli /admin/giris sayfasında, yukarıda verdiğim admin e-postası ve şifresiyle giriliyor. Üretim derlemesini denemek için önce geliştirme sunucusunu kapatıp npm run build, sonra npm run start çalıştırıyorum.

## API uç noktaları

Herkese açık olanlar, giriş gerekmiyor:

- /api/makaleler ve /api/makaleler/slug
- /api/konular ve /api/konular/slug
- /api/terimler ve /api/terimler/slug
- /api/etiketler ve /api/etiketler/slug
- /api/yazarlar ve /api/yazarlar/slug
- /api/ara?q=aranan: makale ve sözlük terimlerinde arama
- /api/sitemap: sitemap için yayındaki içerik listesi

Giriş:

- POST /api/auth/giris
- GET /api/auth/ben, token gerekiyor

Admin uç noktaları admin rolü istiyor:

- /api/admin/makaleler, /api/admin/konular, /api/admin/yazarlar, /api/admin/etiketler ve /api/admin/terimler
- Her birinde listeleme, tek kayıt getirme, ekleme, güncelleme ve silme var
- /api/admin/secenekler formlardaki seçim listelerini veriyor

## SEO ve GEO için yaptıklarım

Tüm dinamik sayfalarda JSON-LD var:

- Her sayfada Organization, ana sayfada WebSite
- Makale sayfasında Article, BreadcrumbList ve SSS varsa FAQPage
- Sözlük ve terim sayfalarında DefinedTermSet, DefinedTerm ve BreadcrumbList
- Konu ve etiket sayfalarında CollectionPage, ItemList ve BreadcrumbList
- Yazar sayfasında ProfilePage, Person ve BreadcrumbList
- Liste sayfalarında CollectionPage ve ItemList
- Hakkımızda sayfasında AboutPage

Teknik SEO:

- sitemap.xml otomatik üretiliyor, yeni içerik kendiliğinden ekleniyor
- robots.txt dosyası var
- Her sayfada başlık, açıklama, canonical adres, OpenGraph ve Twitter kartı tanımlı. Paylaşım görseli olarak og-image.png kullanılıyor, makalenin kapak görseli varsa o kullanılıyor
- Admin paneli, arama sonuçları, konuya göre filtrelenmiş makale listeleri ve 404 sayfası arama motorlarına kapalı
- Breadcrumb hem sayfada görünüyor hem şema olarak var
- Anlamsal HTML kullandım, her sayfada tek h1 var

GEO için:

- Her makalenin başında kısa özet kutusu, sonunda sıkça sorulan sorular bölümü var
- Her terimde kısa tanım kutusu ve ayrıntılı açıklama var
- Ana sayfada site istatistikleri var. Kaç makale, konu, terim, etiket ve yazar olduğu görünüyor
- llms.txt, siteyi ve içeriğini anlatan, yapay zeka botları için düz metin dosyası

## Performans

Canlı siteyi PageSpeed Insights ile ölçtüm, Aralık 2026. Sırasıyla Performans, Erişilebilirlik, En İyi Uygulamalar ve SEO puanları:

- Ana sayfa, mobil ve masaüstü: 100, 100, 96, 100
- Makale sayfası, mobil ve masaüstü: 100, 100, 100, 100
- Sözlük, mobil ve masaüstü: 100, 100, 100, 100

Ana sayfadaki 96, tarayıcı konsoluna yazılan bir uyarıdan geliyor. Ayrıntılar Rapor B'de.

## Yayına alma

Frontend Vercel'de. GitHub deposuna bağlı, main dalına push yapınca otomatik yayınlanıyor. API adresini ve site adresini ortam değişkeni olarak Vercel panelinden verdim.

API için önce yayın klasörünü hazırlıyorum.

dotnet publish -c Release -o publish-api

Çıkan klasörü zip'leyip MonsterASP.NET panelinden wwwroot içine yüklüyorum ve arşivi orada açıyorum. Canlıdaki gizli ayarlar sunucudaki appsettings.Production.json dosyasında, bu dosya git'e eklenmiyor. API'deki Cors:Origins ayarında canlı frontend adresi olmalı.

## Güvenlik

- Gizli ayarlar repoda yok. appsettings.Production.json ve .env dosyaları .gitignore'da.
- Şifreler BCrypt ile özetlenip saklanıyor. Veritabanı dosyasına kullanıcı kaydı koymadım.
- Admin uç noktaları admin rolü istiyor. Oturum süresi dolunca panel kendiliğinden çıkış yapıp giriş sayfasına yönlendiriyor.
- Admin paneli arama motorlarına kapalı. JSON-LD çıktısında küçüktür karakteri kaçırılıyor.
- Swagger sadece geliştirme ortamında açık.
