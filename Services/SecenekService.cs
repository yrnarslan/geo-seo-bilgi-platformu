using BilgiPlatformu.Api.Data;
using BilgiPlatformu.Api.Dtos;
using Microsoft.EntityFrameworkCore;

namespace BilgiPlatformu.Api.Services;

public class SecenekService : ISecenekService
{
    private readonly AppDbContext _context;

    public SecenekService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<AdminSeceneklerDto> GetirAsync()
    {
        var yazarlar = await _context.Yazars
            .AsNoTracking()
            .OrderBy(y => y.ProfilAdi)
            .Select(y => new SecenekDto(y.Id, y.ProfilAdi))
            .ToListAsync();

        var konular = await _context.Konus
            .AsNoTracking()
            .OrderBy(k => k.Ad)
            .Select(k => new SecenekDto(k.Id, k.Ad))
            .ToListAsync();

        var etiketler = await _context.Etikets
            .AsNoTracking()
            .OrderBy(e => e.Ad)
            .Select(e => new SecenekDto(e.Id, e.Ad))
            .ToListAsync();

        var terimler = await _context.Terims
            .AsNoTracking()
            .OrderBy(t => t.Ad)
            .Select(t => new SecenekDto(t.Id, t.Ad))
            .ToListAsync();

        return new AdminSeceneklerDto(yazarlar, konular, etiketler, terimler);
    }
}