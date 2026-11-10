using BilgiPlatformu.Api.Data;
using BilgiPlatformu.Api.Dtos;
using Microsoft.EntityFrameworkCore;

namespace BilgiPlatformu.Api.Services;

public class MakaleService(AppDbContext db) : IMakaleService
{
    private const string Yayinda = "yayinda";

    // Yaklaşık okuma süresi: dakikada ~1200 karakter
    private static int OkumaSuresi(int uzunluk) => Math.Max(1, (int)Math.Ceiling(uzunluk / 1200.0));

    public async Task<SayfaliSonuc<MakaleListeDto>> ListeleAsync(
        int sayfa, int sayfaBoyutu, string? konuSlug, string? etiketSlug, string? yazarSlug, string? terimSlug)
    {
        var sorgu = db.Makales.AsNoTracking().Where(m => m.Durum == Yayinda);

        if (!string.IsNullOrWhiteSpace(konuSlug))
            sorgu = sorgu.Where(m => m.Konu.Slug == konuSlug);
        if (!string.IsNullOrWhiteSpace(etiketSlug))
            sorgu = sorgu.Where(m => m.Etikets.Any(e => e.Slug == etiketSlug));
        if (!string.IsNullOrWhiteSpace(yazarSlug))
            sorgu = sorgu.Where(m => m.Yazar.Slug == yazarSlug);
        if (!string.IsNullOrWhiteSpace(terimSlug))
            sorgu = sorgu.Where(m => m.Terims.Any(t => t.Slug == terimSlug));

        var toplam = await sorgu.CountAsync();

        var satirlar = await sorgu
            .OrderByDescending(m => m.YayinTarihi)
            .Skip((sayfa - 1) * sayfaBoyutu)
            .Take(sayfaBoyutu)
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
                OkumaSuresi(s.Uzunluk), s.Yazar, s.Konu))
            .ToList();

        return new SayfaliSonuc<MakaleListeDto>(ogeler, sayfa, sayfaBoyutu, toplam);
    }

    public async Task<MakaleDetayDto?> GetirAsync(string slug)
    {
        var m = await db.Makales.AsNoTracking()
            .Where(x => x.Slug == slug && x.Durum == Yayinda)
            .Select(x => new
            {
                x.Baslik, x.Slug, x.Ozet, x.Icerik, x.KapakGorseli,
                x.YayinTarihi, x.GuncellemeTarihi, x.SeoBaslik, x.SeoAciklama,
                Yazar = new AdSlugDto(x.Yazar.ProfilAdi, x.Yazar.Slug),
                Konu = new AdSlugDto(x.Konu.Ad, x.Konu.Slug),
                Sss = x.Ssses.OrderBy(s => s.Sira)
                    .Select(s => new SssDto(s.Soru, s.Cevap)).ToList(),
                Kodlar = x.KodOrnegis.OrderBy(k => k.Sira)
                    .Select(k => new KodOrnegiDto(k.Dil, k.Baslik, k.Aciklama, k.Kod)).ToList(),
                Terimler = x.Terims.OrderBy(t => t.Ad)
                    .Select(t => new AdSlugDto(t.Ad, t.Slug)).ToList(),
                Etiketler = x.Etikets.OrderBy(e => e.Ad)
                    .Select(e => new AdSlugDto(e.Ad, e.Slug)).ToList()
            })
            .FirstOrDefaultAsync();

        if (m is null) return null;

        return new MakaleDetayDto(
            m.Baslik, m.Slug, m.Ozet, m.Icerik, m.KapakGorseli,
            m.YayinTarihi, m.GuncellemeTarihi, OkumaSuresi(m.Icerik.Length),
            m.SeoBaslik, m.SeoAciklama, m.Yazar, m.Konu,
            m.Sss, m.Kodlar, m.Terimler, m.Etiketler);
    }
}