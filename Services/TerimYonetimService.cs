using BilgiPlatformu.Api.Data;
using BilgiPlatformu.Api.Dtos;
using BilgiPlatformu.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace BilgiPlatformu.Api.Services;

public class TerimYonetimService : ITerimYonetimService
{
    private readonly AppDbContext _context;

    public TerimYonetimService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<TerimYonetimDto>> ListeleAsync(string? q)
    {
        var sorgu = _context.Terims.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(q))
        {
            var aranan = q.Trim();
            sorgu = sorgu.Where(t => t.Ad.Contains(aranan) || t.KisaTanim.Contains(aranan));
        }

        return await sorgu
            .OrderBy(t => t.Ad)
            .Select(t => new TerimYonetimDto(
                t.Id, t.Ad, t.Slug, t.KisaTanim, t.UzunTanim,
                t.SeoBaslik, t.SeoAciklama,
                t.Konus.Select(k => k.Id).ToList(),
                t.Makales.Count))
            .ToListAsync();
    }

    public async Task<TerimYonetimDto?> GetirAsync(int id)
    {
        return await _context.Terims
            .AsNoTracking()
            .Where(t => t.Id == id)
            .Select(t => new TerimYonetimDto(
                t.Id, t.Ad, t.Slug, t.KisaTanim, t.UzunTanim,
                t.SeoBaslik, t.SeoAciklama,
                t.Konus.Select(k => k.Id).ToList(),
                t.Makales.Count))
            .FirstOrDefaultAsync();
    }

    public async Task<YazmaSonucu<TerimYonetimDto>> OlusturAsync(TerimYazDto dto)
    {
        var (konular, konuHata) = await KonulariGetirAsync(dto.KonuIdleri);
        if (konuHata != null)
            return new YazmaSonucu<TerimYonetimDto>(null, konuHata);

        var (slug, slugHata) = await SlugBelirleAsync(dto.Ad, dto.Slug, null);
        if (slugHata != null)
            return new YazmaSonucu<TerimYonetimDto>(null, slugHata);

        var terim = new Terim
        {
            Ad = dto.Ad.Trim(),
            Slug = slug!,
            KisaTanim = dto.KisaTanim.Trim(),
            UzunTanim = Temizle(dto.UzunTanim),
            SeoBaslik = Temizle(dto.SeoBaslik),
            SeoAciklama = Temizle(dto.SeoAciklama)
        };

        foreach (var konu in konular!)
            terim.Konus.Add(konu);

        _context.Terims.Add(terim);
        await _context.SaveChangesAsync();

        return new YazmaSonucu<TerimYonetimDto>(await GetirAsync(terim.Id));
    }

    public async Task<YazmaSonucu<TerimYonetimDto>> GuncelleAsync(int id, TerimYazDto dto)
    {
        var terim = await _context.Terims
            .Include(t => t.Konus)
            .FirstOrDefaultAsync(t => t.Id == id);

        if (terim == null)
            return new YazmaSonucu<TerimYonetimDto>(null, "Terim bulunamadı.", true);

        var (konular, konuHata) = await KonulariGetirAsync(dto.KonuIdleri);
        if (konuHata != null)
            return new YazmaSonucu<TerimYonetimDto>(null, konuHata);

        var (slug, slugHata) = await SlugBelirleAsync(dto.Ad, dto.Slug, terim);
        if (slugHata != null)
            return new YazmaSonucu<TerimYonetimDto>(null, slugHata);

        terim.Ad = dto.Ad.Trim();
        terim.Slug = slug!;
        terim.KisaTanim = dto.KisaTanim.Trim();
        terim.UzunTanim = Temizle(dto.UzunTanim);
        terim.SeoBaslik = Temizle(dto.SeoBaslik);
        terim.SeoAciklama = Temizle(dto.SeoAciklama);

        terim.Konus.Clear();
        foreach (var konu in konular!)
            terim.Konus.Add(konu);

        await _context.SaveChangesAsync();

        return new YazmaSonucu<TerimYonetimDto>(await GetirAsync(id));
    }

    public async Task<bool> SilAsync(int id)
    {
        var terim = await _context.Terims.FirstOrDefaultAsync(t => t.Id == id);
        if (terim == null)
            return false;

        // konu_terim ve makale_terim satırlarını veri tabanı (ON DELETE CASCADE) siler
        _context.Terims.Remove(terim);
        await _context.SaveChangesAsync();
        return true;
    }

    private static string? Temizle(string? deger)
    {
        return string.IsNullOrWhiteSpace(deger) ? null : deger.Trim();
    }

    private async Task<(List<Konu>? Konular, string? Hata)> KonulariGetirAsync(List<int> idler)
    {
        var tekil = idler.Distinct().ToList();
        var konular = await _context.Konus.Where(k => tekil.Contains(k.Id)).ToListAsync();

        if (konular.Count != tekil.Count)
            return (null, "Seçilen konulardan bir veya daha fazlası bulunamadı.");

        return (konular, null);
    }

    private async Task<(string? Slug, string? Hata)> SlugBelirleAsync(string ad, string? istenen, Terim? mevcut)
    {
        int mevcutId = mevcut?.Id ?? 0;

        if (!string.IsNullOrWhiteSpace(istenen))
        {
            var slug = SlugUretici.Uret(istenen);
            if (slug == "")
                return (null, "Geçerli bir slug üretilemedi.");

            bool kullaniliyor = await _context.Terims.AnyAsync(t => t.Slug == slug && t.Id != mevcutId);
            return kullaniliyor ? (null, "Bu slug zaten kullanılıyor.") : (slug, null);
        }

        if (mevcut != null)
            return (mevcut.Slug, null);

        var temel = SlugUretici.Uret(ad);
        if (temel == "")
            return (null, "Ad'dan geçerli bir slug üretilemedi.");

        var aday = temel;
        int sayac = 2;
        while (await _context.Terims.AnyAsync(t => t.Slug == aday))
        {
            aday = $"{temel}-{sayac}";
            sayac++;
        }

        return (aday, null);
    }
}