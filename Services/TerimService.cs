using BilgiPlatformu.Api.Data;
using BilgiPlatformu.Api.Dtos;
using Microsoft.EntityFrameworkCore;

namespace BilgiPlatformu.Api.Services;

public class TerimService : ITerimService
{
    private const string Yayinda = "yayinda";

    private readonly AppDbContext _context;

    public TerimService(AppDbContext context)
    {
        _context = context;
    }

    // Sözlük: tüm terimler alfabetik. İsteğe bağlı harf filtresi ve arama.
    public async Task<IReadOnlyList<TerimListeDto>> ListeleAsync(string? harf, string? q)
    {
        var sorgu = _context.Terims.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(harf))
        {
            var h = harf.Trim()[..1];
            sorgu = sorgu.Where(t => t.Ad.StartsWith(h));
        }

        if (!string.IsNullOrWhiteSpace(q))
        {
            var aranan = q.Trim();
            sorgu = sorgu.Where(t => t.Ad.Contains(aranan) || t.KisaTanim.Contains(aranan));
        }

        return await sorgu
            .OrderBy(t => t.Ad)
            .Select(t => new TerimListeDto(t.Ad, t.Slug, t.KisaTanim))
            .ToListAsync();
    }

    public async Task<TerimDetayDto?> GetirAsync(string slug)
    {
        var t = await _context.Terims.AsNoTracking()
            .Where(x => x.Slug == slug)
            .Select(x => new
            {
                x.Id, x.Ad, x.Slug, x.KisaTanim, x.UzunTanim,
                x.SeoBaslik, x.SeoAciklama,
                MakaleSayisi = x.Makales.Count(m => m.Durum == Yayinda),
                Konular = x.Konus.OrderBy(k => k.Ad)
                    .Select(k => new AdSlugDto(k.Ad, k.Slug)).ToList()
            })
            .FirstOrDefaultAsync();

        if (t is null) return null;

        // İlgili terimler: yayındaki makalelerde bu terimle birlikte geçen diğer terimler
        var iliskili = await _context.Terims.AsNoTracking()
            .Where(x => x.Id != t.Id &&
                        x.Makales.Any(m => m.Durum == Yayinda &&
                                           m.Terims.Any(y => y.Id == t.Id)))
            .OrderBy(x => x.Ad)
            .Select(x => new AdSlugDto(x.Ad, x.Slug))
            .Take(6)
            .ToListAsync();

        return new TerimDetayDto(
            t.Ad, t.Slug, t.KisaTanim, t.UzunTanim,
            t.SeoBaslik, t.SeoAciklama, t.MakaleSayisi,
            t.Konular, iliskili);
    }
}