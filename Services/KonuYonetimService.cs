using BilgiPlatformu.Api.Data;
using BilgiPlatformu.Api.Dtos;
using BilgiPlatformu.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace BilgiPlatformu.Api.Services;

public class KonuYonetimService : IKonuYonetimService
{
    private readonly AppDbContext _context;

    public KonuYonetimService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<KonuYonetimDto>> ListeleAsync(string? q)
    {
        var sorgu = _context.Konus.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(q))
        {
            var aranan = q.Trim();
            sorgu = sorgu.Where(k => k.Ad.Contains(aranan));
        }

        return await sorgu
            .OrderBy(k => k.Ad)
            .Select(k => new KonuYonetimDto(
                k.Id, k.UstKonuId, k.UstKonu != null ? k.UstKonu.Ad : null,
                k.Ad, k.Slug, k.Aciklama, k.Gorsel, k.SeoBaslik, k.SeoAciklama,
                k.Makales.Count, k.InverseUstKonu.Count))
            .ToListAsync();
    }

    public async Task<KonuYonetimDto?> GetirAsync(int id)
    {
        return await _context.Konus
            .AsNoTracking()
            .Where(k => k.Id == id)
            .Select(k => new KonuYonetimDto(
                k.Id, k.UstKonuId, k.UstKonu != null ? k.UstKonu.Ad : null,
                k.Ad, k.Slug, k.Aciklama, k.Gorsel, k.SeoBaslik, k.SeoAciklama,
                k.Makales.Count, k.InverseUstKonu.Count))
            .FirstOrDefaultAsync();
    }

    public async Task<YazmaSonucu<KonuYonetimDto>> OlusturAsync(KonuYazDto dto)
    {
        var ustHata = await UstKonuDogrulaAsync(dto.UstKonuId, 0);
        if (ustHata != null)
            return new YazmaSonucu<KonuYonetimDto>(null, ustHata);

        var (slug, slugHata) = await SlugBelirleAsync(dto.Ad, dto.Slug, null);
        if (slugHata != null)
            return new YazmaSonucu<KonuYonetimDto>(null, slugHata);

        var konu = new Konu
        {
            UstKonuId = dto.UstKonuId,
            Ad = dto.Ad.Trim(),
            Slug = slug!,
            Aciklama = Temizle(dto.Aciklama),
            Gorsel = Temizle(dto.Gorsel),
            SeoBaslik = Temizle(dto.SeoBaslik),
            SeoAciklama = Temizle(dto.SeoAciklama)
        };

        _context.Konus.Add(konu);
        await _context.SaveChangesAsync();

        return new YazmaSonucu<KonuYonetimDto>(await GetirAsync(konu.Id));
    }

    public async Task<YazmaSonucu<KonuYonetimDto>> GuncelleAsync(int id, KonuYazDto dto)
    {
        var konu = await _context.Konus.FirstOrDefaultAsync(k => k.Id == id);
        if (konu == null)
            return new YazmaSonucu<KonuYonetimDto>(null, "Konu bulunamadı.", true);

        var ustHata = await UstKonuDogrulaAsync(dto.UstKonuId, id);
        if (ustHata != null)
            return new YazmaSonucu<KonuYonetimDto>(null, ustHata);

        var (slug, slugHata) = await SlugBelirleAsync(dto.Ad, dto.Slug, konu);
        if (slugHata != null)
            return new YazmaSonucu<KonuYonetimDto>(null, slugHata);

        konu.UstKonuId = dto.UstKonuId;
        konu.Ad = dto.Ad.Trim();
        konu.Slug = slug!;
        konu.Aciklama = Temizle(dto.Aciklama);
        konu.Gorsel = Temizle(dto.Gorsel);
        konu.SeoBaslik = Temizle(dto.SeoBaslik);
        konu.SeoAciklama = Temizle(dto.SeoAciklama);
        await _context.SaveChangesAsync();

        return new YazmaSonucu<KonuYonetimDto>(await GetirAsync(id));
    }

    public async Task<YazmaSonucu<bool>> SilAsync(int id)
    {
        var konu = await _context.Konus.FirstOrDefaultAsync(k => k.Id == id);
        if (konu == null)
            return new YazmaSonucu<bool>(false, "Konu bulunamadı.", true);

        // ust_konu_id ve makale.konu_id için CASCADE yok; bağlı kayıtlar varsa silinemez
        if (await _context.Konus.AnyAsync(k => k.UstKonuId == id))
            return new YazmaSonucu<bool>(false, "Bu konunun alt konuları var. Önce onları silin veya taşıyın.");

        if (await _context.Makales.AnyAsync(m => m.KonuId == id))
            return new YazmaSonucu<bool>(false, "Bu konuya bağlı makaleler var. Önce makaleleri silin veya başka bir konuya taşıyın.");

        _context.Konus.Remove(konu);
        await _context.SaveChangesAsync();
        return new YazmaSonucu<bool>(true);
    }

    private static string? Temizle(string? deger)
    {
        return string.IsNullOrWhiteSpace(deger) ? null : deger.Trim();
    }

    // üst konu var mı kendi mi döngü oluşturuyor mu
    private async Task<string?> UstKonuDogrulaAsync(int? ustKonuId, int mevcutId)
    {
        if (ustKonuId == null)
            return null;

        if (mevcutId != 0 && ustKonuId == mevcutId)
            return "Bir konu kendi üst konusu olamaz.";

        var ust = await _context.Konus.AsNoTracking().FirstOrDefaultAsync(k => k.Id == ustKonuId);
        if (ust == null)
            return "Üst konu bulunamadı.";

        // üst konuda bu konu varsa döngü oluşur
        int sinir = 0;
        var gecerli = ust;
        while (mevcutId != 0 && gecerli.UstKonuId != null && sinir < 50)
        {
            if (gecerli.UstKonuId == mevcutId)
                return "Bu seçim konular arasında döngü oluşturur (bir alt konuyu üst konu yapamazsınız).";

            int sonrakiId = gecerli.UstKonuId.Value;
            gecerli = await _context.Konus.AsNoTracking().FirstAsync(k => k.Id == sonrakiId);
            sinir++;
        }

        return null;
    }

    private async Task<(string? Slug, string? Hata)> SlugBelirleAsync(string ad, string? istenen, Konu? mevcut)
    {
        int mevcutId = mevcut?.Id ?? 0;

        if (!string.IsNullOrWhiteSpace(istenen))
        {
            var slug = SlugUretici.Uret(istenen);
            if (slug == "")
                return (null, "Geçerli bir slug üretilemedi.");

            bool kullaniliyor = await _context.Konus.AnyAsync(k => k.Slug == slug && k.Id != mevcutId);
            return kullaniliyor ? (null, "Bu slug zaten kullanılıyor.") : (slug, null);
        }

        if (mevcut != null)
            return (mevcut.Slug, null);

        var temel = SlugUretici.Uret(ad);
        if (temel == "")
            return (null, "Ad'dan geçerli bir slug üretilemedi.");

        var aday = temel;
        int sayac = 2;
        while (await _context.Konus.AnyAsync(k => k.Slug == aday))
        {
            aday = $"{temel}-{sayac}";
            sayac++;
        }

        return (aday, null);
    }
}