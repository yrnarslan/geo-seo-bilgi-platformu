using BilgiPlatformu.Api.Data;
using BilgiPlatformu.Api.Dtos;
using Microsoft.EntityFrameworkCore;

namespace BilgiPlatformu.Api.Services;

public class AramaService : IAramaService
{
    private const string Yayinda = "yayinda";
    private const int GrupLimiti = 10;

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
                        (m.Baslik.Contains(aranan) || m.Ozet.Contains(aranan) || m.Icerik.Contains(aranan)));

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
            .Where(t => t.Ad.Contains(aranan) || t.KisaTanim.Contains(aranan));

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
            .Where(k => k.Ad.Contains(aranan) ||
                        (k.Aciklama != null && k.Aciklama.Contains(aranan)));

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
            .Where(y => y.ProfilAdi.Contains(aranan) &&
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