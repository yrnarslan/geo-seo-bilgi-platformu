using BilgiPlatformu.Api.Data;
using BilgiPlatformu.Api.Dtos;
using Microsoft.EntityFrameworkCore;

namespace BilgiPlatformu.Api.Services;

public class AramaService : IAramaService
{
    private const string Yayinda = "yayinda";
    private const int GrupLimiti = 10;

    // Veritabanı Türkçe karşılaştırma kuralıyla (Turkish_CI_AS) kurulu olduğu için
    // "api" ile "API" eşleşmiyordu (Türkçede I harfinin küçüğü ı'dır).
    // Arama sorgularında büyük/küçük harf ve aksan duyarsız bu kural kullanılır.
    private const string Karsilastirma = "Latin1_General_100_CI_AI";

    private readonly AppDbContext _context;

    public AramaService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<AramaSonucDto> AraAsync(string q)
    {
        var aranan = q.Trim();

        // Aynı DbContext üzerinde sorgular sırayla çalıştırılır (paralel çalıştırılamaz)
        var makaleler = await AraMakaleAsync(aranan);
        var terimler = await AraTerimAsync(aranan);
        var konular = await AraKonuAsync(aranan);
        var yazarlar = await AraYazarAsync(aranan);

        var toplam = makaleler.Toplam + terimler.Toplam + konular.Toplam + yazarlar.Toplam;

        return new AramaSonucDto(aranan, toplam, makaleler, terimler, konular, yazarlar);
    }

    private async Task<AramaGrubu<MakaleListeDto>> AraMakaleAsync(string aranan)
    {
        var sorgu = _context.Makales.AsNoTracking()
            .Where(m => m.Durum == Yayinda &&
                        (EF.Functions.Collate(m.Baslik, Karsilastirma).Contains(aranan) ||
                         EF.Functions.Collate(m.Ozet, Karsilastirma).Contains(aranan) ||
                         EF.Functions.Collate(m.Icerik, Karsilastirma).Contains(aranan)));

        var toplam = await sorgu.CountAsync();

        var satirlar = await sorgu
            .OrderByDescending(m => m.YayinTarihi)
            .Take(GrupLimiti)
            .Select(m => new
            {
                m.Baslik, m.Slug, m.Ozet, m.YayinTarihi,
                Uzunluk = m.Icerik.Length,
                Yazar = new AdSlugDto(m.Yazar.ProfilAdi, m.Yazar.Slug),
                Konu = new AdSlugDto(m.Konu.Ad, m.Konu.Slug)
            })
            .ToListAsync();

        var ogeler = satirlar
            .Select(s => new MakaleListeDto(
                s.Baslik, s.Slug, s.Ozet, s.YayinTarihi,
                OkumaSuresiHesaplayici.Hesapla(s.Uzunluk), s.Yazar, s.Konu))
            .ToList();

        return new AramaGrubu<MakaleListeDto>(toplam, ogeler);
    }

    private async Task<AramaGrubu<TerimListeDto>> AraTerimAsync(string aranan)
    {
        var sorgu = _context.Terims.AsNoTracking()
            .Where(t => EF.Functions.Collate(t.Ad, Karsilastirma).Contains(aranan) ||
                        EF.Functions.Collate(t.KisaTanim, Karsilastirma).Contains(aranan));

        var toplam = await sorgu.CountAsync();

        var ogeler = await sorgu
            .OrderBy(t => t.Ad)
            .Take(GrupLimiti)
            .Select(t => new TerimListeDto(t.Ad, t.Slug, t.KisaTanim))
            .ToListAsync();

        return new AramaGrubu<TerimListeDto>(toplam, ogeler);
    }

    private async Task<AramaGrubu<KonuListeDto>> AraKonuAsync(string aranan)
    {
        var sorgu = _context.Konus.AsNoTracking()
            .Where(k => EF.Functions.Collate(k.Ad, Karsilastirma).Contains(aranan) ||
                        (k.Aciklama != null &&
                         EF.Functions.Collate(k.Aciklama, Karsilastirma).Contains(aranan)));

        var toplam = await sorgu.CountAsync();

        var ogeler = await sorgu
            .OrderBy(k => k.Ad)
            .Take(GrupLimiti)
            .Select(k => new KonuListeDto(
                k.Ad, k.Slug, k.Aciklama, k.Gorsel,
                k.Makales.Count(m => m.Durum == Yayinda),
                k.InverseUstKonu.Count))
            .ToListAsync();

        return new AramaGrubu<KonuListeDto>(toplam, ogeler);
    }

    private async Task<AramaGrubu<YazarListeDto>> AraYazarAsync(string aranan)
    {
        // Yazarlar listesindeki kural: yalnızca yayında makalesi olan yazarlar
        var sorgu = _context.Yazars.AsNoTracking()
            .Where(y => EF.Functions.Collate(y.ProfilAdi, Karsilastirma).Contains(aranan) &&
                        y.Makales.Any(m => m.Durum == Yayinda));

        var toplam = await sorgu.CountAsync();

        var ogeler = await sorgu
            .OrderBy(y => y.ProfilAdi)
            .Take(GrupLimiti)
            .Select(y => new YazarListeDto(
                y.ProfilAdi, y.Slug, y.ProfilFotografi,
                y.Makales.Count(m => m.Durum == Yayinda)))
            .ToListAsync();

        return new AramaGrubu<YazarListeDto>(toplam, ogeler);
    }
}