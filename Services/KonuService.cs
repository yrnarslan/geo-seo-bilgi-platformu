using BilgiPlatformu.Api.Data;
using BilgiPlatformu.Api.Dtos;
using Microsoft.EntityFrameworkCore;

namespace BilgiPlatformu.Api.Services;

public class KonuService : IKonuService
{
    private const string Yayinda = "yayinda";

    private readonly AppDbContext _context;

    public KonuService(AppDbContext context)
    {
        _context = context;
    }

    // "Tüm konular" sayfası: yalnızca ana konular (alt konular detay sayfasında görünür)
    public async Task<IReadOnlyList<KonuListeDto>> ListeleAsync()
    {
        return await _context.Konus.AsNoTracking()
            .Where(k => k.UstKonuId == null)
            .OrderBy(k => k.Ad)
            .Select(k => new KonuListeDto(
                k.Ad,
                k.Slug,
                k.Aciklama,
                k.Gorsel,
                k.Makales.Count(m => m.Durum == Yayinda),
                k.InverseUstKonu.Count))
            .ToListAsync();
    }

    public async Task<KonuDetayDto?> GetirAsync(string slug)
    {
        return await _context.Konus.AsNoTracking()
            .Where(k => k.Slug == slug)
            .Select(k => new KonuDetayDto(
                k.Ad,
                k.Slug,
                k.Aciklama,
                k.Gorsel,
                k.SeoBaslik,
                k.SeoAciklama,
                k.UstKonu == null ? null : new AdSlugDto(k.UstKonu.Ad, k.UstKonu.Slug),
                k.Makales.Count(m => m.Durum == Yayinda),
                k.InverseUstKonu.OrderBy(a => a.Ad)
                    .Select(a => new AdSlugDto(a.Ad, a.Slug)).ToList(),
                k.Terims.OrderBy(t => t.Ad)
                    .Select(t => new AdSlugDto(t.Ad, t.Slug)).ToList()))
            .FirstOrDefaultAsync();
    }
}