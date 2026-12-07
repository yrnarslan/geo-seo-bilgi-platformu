using BilgiPlatformu.Api.Data;
using BilgiPlatformu.Api.Dtos;
using BilgiPlatformu.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace BilgiPlatformu.Api.Services;

public class YazarYonetimService : IYazarYonetimService
{
    private readonly AppDbContext _context;

    public YazarYonetimService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<YazarYonetimDto>> ListeleAsync(string? q)
    {
        var sorgu = _context.Yazars.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(q))
        {
            var aranan = q.Trim();
            sorgu = sorgu.Where(y => y.ProfilAdi.Contains(aranan));
        }

        return await sorgu
            .OrderBy(y => y.ProfilAdi)
            .Select(y => new YazarYonetimDto(
                y.Id, y.ProfilAdi, y.Slug, y.Biyografi,
                y.ProfilFotografi, y.SosyalMedya, y.Makales.Count))
            .ToListAsync();
    }

    public async Task<YazarYonetimDto?> GetirAsync(int id)
    {
        return await _context.Yazars
            .AsNoTracking()
            .Where(y => y.Id == id)
            .Select(y => new YazarYonetimDto(
                y.Id, y.ProfilAdi, y.Slug, y.Biyografi,
                y.ProfilFotografi, y.SosyalMedya, y.Makales.Count))
            .FirstOrDefaultAsync();
    }

    public async Task<YazmaSonucu<YazarYonetimDto>> OlusturAsync(YazarYazDto dto)
    {
        var (slug, hata) = await SlugBelirleAsync(dto.ProfilAdi, dto.Slug, null);
        if (hata != null)
            return new YazmaSonucu<YazarYonetimDto>(null, hata);

        var yazar = new Yazar
        {
            ProfilAdi = dto.ProfilAdi.Trim(),
            Slug = slug!,
            Biyografi = Temizle(dto.Biyografi),
            ProfilFotografi = Temizle(dto.ProfilFotografi),
            SosyalMedya = Temizle(dto.SosyalMedya)
        };

        _context.Yazars.Add(yazar);
        await _context.SaveChangesAsync();

        return new YazmaSonucu<YazarYonetimDto>(await GetirAsync(yazar.Id));
    }

    public async Task<YazmaSonucu<YazarYonetimDto>> GuncelleAsync(int id, YazarYazDto dto)
    {
        var yazar = await _context.Yazars.FirstOrDefaultAsync(y => y.Id == id);
        if (yazar == null)
            return new YazmaSonucu<YazarYonetimDto>(null, "Yazar bulunamadı.", true);

        var (slug, hata) = await SlugBelirleAsync(dto.ProfilAdi, dto.Slug, yazar);
        if (hata != null)
            return new YazmaSonucu<YazarYonetimDto>(null, hata);

        yazar.ProfilAdi = dto.ProfilAdi.Trim();
        yazar.Slug = slug!;
        yazar.Biyografi = Temizle(dto.Biyografi);
        yazar.ProfilFotografi = Temizle(dto.ProfilFotografi);
        yazar.SosyalMedya = Temizle(dto.SosyalMedya);
        await _context.SaveChangesAsync();

        return new YazmaSonucu<YazarYonetimDto>(await GetirAsync(id));
    }

    public async Task<YazmaSonucu<bool>> SilAsync(int id)
    {
        var yazar = await _context.Yazars.FirstOrDefaultAsync(y => y.Id == id);
        if (yazar == null)
            return new YazmaSonucu<bool>(false, "Yazar bulunamadı.", true);

        //  makalesi olan yazar silinemez
        bool makaleVar = await _context.Makales.AnyAsync(m => m.YazarId == id);
        if (makaleVar)
            return new YazmaSonucu<bool>(false, "Bu yazara bağlı makaleler var. Önce makaleleri silin veya başka bir yazara atayın.");

        _context.Yazars.Remove(yazar);
        await _context.SaveChangesAsync();
        return new YazmaSonucu<bool>(true);
    }

    private static string? Temizle(string? deger)
    {
        return string.IsNullOrWhiteSpace(deger) ? null : deger.Trim();
    }

    private async Task<(string? Slug, string? Hata)> SlugBelirleAsync(string ad, string? istenen, Yazar? mevcut)
    {
        int mevcutId = mevcut?.Id ?? 0;

        if (!string.IsNullOrWhiteSpace(istenen))
        {
            var slug = SlugUretici.Uret(istenen);
            if (slug == "")
                return (null, "Geçerli bir slug üretilemedi.");

            bool kullaniliyor = await _context.Yazars.AnyAsync(y => y.Slug == slug && y.Id != mevcutId);
            return kullaniliyor ? (null, "Bu slug zaten kullanılıyor.") : (slug, null);
        }

        if (mevcut != null)
            return (mevcut.Slug, null);

        var temel = SlugUretici.Uret(ad);
        if (temel == "")
            return (null, "Profil adından geçerli bir slug üretilemedi.");

        var aday = temel;
        int sayac = 2;
        while (await _context.Yazars.AnyAsync(y => y.Slug == aday))
        {
            aday = $"{temel}-{sayac}";
            sayac++;
        }

        return (aday, null);
    }
}