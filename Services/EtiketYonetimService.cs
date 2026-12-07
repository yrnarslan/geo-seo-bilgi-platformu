using BilgiPlatformu.Api.Data;
using BilgiPlatformu.Api.Dtos;
using BilgiPlatformu.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace BilgiPlatformu.Api.Services;

public class EtiketYonetimService : IEtiketYonetimService
{
    private readonly AppDbContext _context;

    public EtiketYonetimService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<EtiketYonetimDto>> ListeleAsync(string? q)
    {
        var sorgu = _context.Etikets.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(q))
        {
            var aranan = q.Trim();
            sorgu = sorgu.Where(e => e.Ad.Contains(aranan));
        }

        return await sorgu
            .OrderBy(e => e.Ad)
            .Select(e => new EtiketYonetimDto(e.Id, e.Ad, e.Slug, e.Makales.Count))
            .ToListAsync();
    }

    public async Task<EtiketYonetimDto?> GetirAsync(int id)
    {
        return await _context.Etikets
            .AsNoTracking()
            .Where(e => e.Id == id)
            .Select(e => new EtiketYonetimDto(e.Id, e.Ad, e.Slug, e.Makales.Count))
            .FirstOrDefaultAsync();
    }

    public async Task<YazmaSonucu<EtiketYonetimDto>> OlusturAsync(EtiketYazDto dto)
    {
        var (slug, hata) = await SlugBelirleAsync(dto.Ad, dto.Slug, null);
        if (hata != null)
            return new YazmaSonucu<EtiketYonetimDto>(null, hata);

        var etiket = new Etiket
        {
            Ad = dto.Ad.Trim(),
            Slug = slug!
        };

        _context.Etikets.Add(etiket);
        await _context.SaveChangesAsync();

        return new YazmaSonucu<EtiketYonetimDto>(await GetirAsync(etiket.Id));
    }

    public async Task<YazmaSonucu<EtiketYonetimDto>> GuncelleAsync(int id, EtiketYazDto dto)
    {
        var etiket = await _context.Etikets.FirstOrDefaultAsync(e => e.Id == id);
        if (etiket == null)
            return new YazmaSonucu<EtiketYonetimDto>(null, "Etiket bulunamadı.", true);

        var (slug, hata) = await SlugBelirleAsync(dto.Ad, dto.Slug, etiket);
        if (hata != null)
            return new YazmaSonucu<EtiketYonetimDto>(null, hata);

        etiket.Ad = dto.Ad.Trim();
        etiket.Slug = slug!;
        await _context.SaveChangesAsync();

        return new YazmaSonucu<EtiketYonetimDto>(await GetirAsync(id));
    }

    public async Task<bool> SilAsync(int id)
    {
        var etiket = await _context.Etikets.FirstOrDefaultAsync(e => e.Id == id);
        if (etiket == null)
            return false;

        // makale_etiket bağlantı satırlarını veri tabanı siler
        _context.Etikets.Remove(etiket);
        await _context.SaveChangesAsync();
        return true;
    }

    private async Task<(string? Slug, string? Hata)> SlugBelirleAsync(string ad, string? istenen, Etiket? mevcut)
    {
        int mevcutId = mevcut?.Id ?? 0;

        // Slug elle giriliyse düzelt ve benzersiz mi kontrol et
        if (!string.IsNullOrWhiteSpace(istenen))
        {
            var slug = SlugUretici.Uret(istenen);
            if (slug == "")
                return (null, "Geçerli bir slug üretilemedi.");

            bool kullaniliyor = await _context.Etikets.AnyAsync(e => e.Slug == slug && e.Id != mevcutId);
            return kullaniliyor ? (null, "Bu slug zaten kullanılıyor.") : (slug, null);
        }

        // güncellemede slug boşsa mevcut slug korur
        if (mevcut != null)
            return (mevcut.Slug, null);

        // yeni kayıtta addan üretir eğer çakışırsa -2, -3 ekler
        var temel = SlugUretici.Uret(ad);
        if (temel == "")
            return (null, "Ad'dan geçerli bir slug üretilemedi.");

        var aday = temel;
        int sayac = 2;
        while (await _context.Etikets.AnyAsync(e => e.Slug == aday))
        {
            aday = $"{temel}-{sayac}";
            sayac++;
        }

        return (aday, null);
    }
}