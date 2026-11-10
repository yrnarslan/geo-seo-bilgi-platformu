using BilgiPlatformu.Api.Data;
using BilgiPlatformu.Api.Dtos;
using Microsoft.EntityFrameworkCore;

namespace BilgiPlatformu.Api.Services;

public class YazarService : IYazarService
{
    private const string Yayinda = "yayinda";

    private readonly AppDbContext _context;

    public YazarService(AppDbContext context)
    {
        _context = context;
    }

    // Yazarlar sayfası: yalnızca yayında makalesi olan yazarlar
    public async Task<IReadOnlyList<YazarListeDto>> ListeleAsync()
    {
        return await _context.Yazars.AsNoTracking()
            .Where(y => y.Makales.Any(m => m.Durum == Yayinda))
            .OrderBy(y => y.ProfilAdi)
            .Select(y => new YazarListeDto(
                y.ProfilAdi,
                y.Slug,
                y.ProfilFotografi,
                y.Makales.Count(m => m.Durum == Yayinda)))
            .ToListAsync();
    }

    public async Task<YazarDetayDto?> GetirAsync(string slug)
    {
        return await _context.Yazars.AsNoTracking()
            .Where(y => y.Slug == slug)
            .Select(y => new YazarDetayDto(
                y.ProfilAdi,
                y.Slug,
                y.Biyografi,
                y.ProfilFotografi,
                y.SosyalMedya,
                y.Makales.Count(m => m.Durum == Yayinda)))
            .FirstOrDefaultAsync();
    }
}