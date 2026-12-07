using BilgiPlatformu.Api.Data;
using BilgiPlatformu.Api.Dtos;
using Microsoft.EntityFrameworkCore;

namespace BilgiPlatformu.Api.Services;

public class SitemapService : ISitemapService
{
    private readonly AppDbContext _context;

    public SitemapService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<SitemapDto> GetirAsync()
    {
        //sadece yayında olan makaleler
        var makaleler = await _context.Makales
            .AsNoTracking()
            .Where(m => m.Durum == "yayinda")
            .Select(m => new SitemapOgeDto(m.Slug, m.GuncellemeTarihi))
            .ToListAsync();

        // Terim, yazar, etiket: yayında makalesi olanlar; lastmod = bağlı en yeni makale tarihi
        var terimler = await _context.Terims
            .AsNoTracking()
            .Select(t => new
            {
                t.Slug,
                Son = t.Makales.Where(m => m.Durum == "yayinda").Max(m => (DateTime?)m.GuncellemeTarihi)
            })
            .Where(x => x.Son != null)
            .ToListAsync();

        var yazarlar = await _context.Yazars
            .AsNoTracking()
            .Select(y => new
            {
                y.Slug,
                Son = y.Makales.Where(m => m.Durum == "yayinda").Max(m => (DateTime?)m.GuncellemeTarihi)
            })
            .Where(x => x.Son != null)
            .ToListAsync();

        var etiketler = await _context.Etikets
            .AsNoTracking()
            .Select(e => new
            {
                e.Slug,
                Son = e.Makales.Where(m => m.Durum == "yayinda").Max(m => (DateTime?)m.GuncellemeTarihi)
            })
            .Where(x => x.Son != null)
            .ToListAsync();

        //  kendi yayındaki makalesi ya da alt konusunun yayındaki makalesi varsa
        var konuSonTarihleri = await _context.Makales
            .AsNoTracking()
            .Where(m => m.Durum == "yayinda")
            .GroupBy(m => m.KonuId)
            .Select(g => new { KonuId = g.Key, Son = g.Max(m => m.GuncellemeTarihi) })
            .ToDictionaryAsync(x => x.KonuId, x => x.Son);

        var tumKonular = await _context.Konus
            .AsNoTracking()
            .Select(k => new { k.Id, k.UstKonuId, k.Slug })
            .ToListAsync();

        var konular = new List<SitemapOgeDto>();
        foreach (var konu in tumKonular)
        {
            DateTime? son = konuSonTarihleri.TryGetValue(konu.Id, out var kendi) ? kendi : null;

            foreach (var alt in tumKonular.Where(a => a.UstKonuId == konu.Id))
            {
                if (konuSonTarihleri.TryGetValue(alt.Id, out var altTarih) && (son == null || altTarih > son))
                    son = altTarih;
            }

            if (son != null)
                konular.Add(new SitemapOgeDto(konu.Slug, son.Value));
        }

        return new SitemapDto(
            Sirala(makaleler),
            Sirala(konular),
            Sirala(terimler.Select(x => new SitemapOgeDto(x.Slug, x.Son!.Value))),
            Sirala(yazarlar.Select(x => new SitemapOgeDto(x.Slug, x.Son!.Value))),
            Sirala(etiketler.Select(x => new SitemapOgeDto(x.Slug, x.Son!.Value))));
    }

    // çıktı her seferinde aynı sırada gelsin sluga göre
    private static List<SitemapOgeDto> Sirala(IEnumerable<SitemapOgeDto> liste)
    {
        return liste.OrderBy(x => x.Slug, StringComparer.Ordinal).ToList();
    }
}