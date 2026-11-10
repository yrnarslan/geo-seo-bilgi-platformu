using BilgiPlatformu.Api.Data;
using BilgiPlatformu.Api.Dtos;
using Microsoft.EntityFrameworkCore;

namespace BilgiPlatformu.Api.Services;

public class EtiketService : IEtiketService
{
    private const string Yayinda = "yayinda";

    private readonly AppDbContext _context;

    public EtiketService(AppDbContext context)
    {
        _context = context;
    }

    // Etiketler sayfası: yalnızca yayında makalesi olan etiketler
    public async Task<IReadOnlyList<EtiketListeDto>> ListeleAsync()
    {
        return await _context.Etikets.AsNoTracking()
            .Where(e => e.Makales.Any(m => m.Durum == Yayinda))
            .OrderBy(e => e.Ad)
            .Select(e => new EtiketListeDto(
                e.Ad,
                e.Slug,
                e.Makales.Count(m => m.Durum == Yayinda)))
            .ToListAsync();
    }

    public async Task<EtiketDetayDto?> GetirAsync(string slug)
    {
        var e = await _context.Etikets.AsNoTracking()
            .Where(x => x.Slug == slug)
            .Select(x => new
            {
                x.Id, x.Ad, x.Slug,
                MakaleSayisi = x.Makales.Count(m => m.Durum == Yayinda)
            })
            .FirstOrDefaultAsync();

        if (e is null) return null;

        // İlgili etiketler: yayındaki makalelerde bu etiketle birlikte geçen diğer etiketler
        var ilgili = await _context.Etikets.AsNoTracking()
            .Where(x => x.Id != e.Id &&
                        x.Makales.Any(m => m.Durum == Yayinda &&
                                           m.Etikets.Any(y => y.Id == e.Id)))
            .OrderBy(x => x.Ad)
            .Select(x => new AdSlugDto(x.Ad, x.Slug))
            .Take(6)
            .ToListAsync();

        return new EtiketDetayDto(e.Ad, e.Slug, e.MakaleSayisi, ilgili);
    }
}