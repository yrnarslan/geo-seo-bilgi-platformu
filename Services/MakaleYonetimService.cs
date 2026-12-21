using BilgiPlatformu.Api.Data;
using BilgiPlatformu.Api.Dtos;
using BilgiPlatformu.Api.Entities;
using Microsoft.EntityFrameworkCore;


namespace BilgiPlatformu.Api.Services;

public class MakaleYonetimService : IMakaleYonetimService
{
    private const string Yayinda = "yayinda";

    private readonly AppDbContext _context;

    public MakaleYonetimService(AppDbContext context)
    {
        _context = context;
    }

    // Yönetim listesi: taslaklar dahil tüm makaleler
    public async Task<SayfaliSonuc<MakaleYonetimListeDto>> ListeleAsync(
        int sayfa, int sayfaBoyutu, string? q, string? durum,
        DateTime? guncellemeBaslangic, DateTime? guncellemeBitis)
    {
        var sorgu = _context.Makales.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(q))
        {
            var aranan = q.Trim();
            sorgu = sorgu.Where(m =>
                m.Baslik.Contains(aranan) ||
                m.Yazar.ProfilAdi.Contains(aranan) ||
                m.Konu.Ad.Contains(aranan));
        }

        if (durum is "taslak" or Yayinda)
            sorgu = sorgu.Where(m => m.Durum == durum);

        if (guncellemeBaslangic.HasValue)
        {
            var baslangic = guncellemeBaslangic.Value.Date;
            sorgu = sorgu.Where(m => m.GuncellemeTarihi >= baslangic);
        }

        if (guncellemeBitis.HasValue)
        {
            // Bitiş günü dahil olsun: ertesi günün başlangıcından küçük
            var bitis = guncellemeBitis.Value.Date.AddDays(1);
            sorgu = sorgu.Where(m => m.GuncellemeTarihi < bitis);
        }

        var toplam = await sorgu.CountAsync();

        var ogeler = await sorgu
            .OrderByDescending(m => m.GuncellemeTarihi)
            .Skip((sayfa - 1) * sayfaBoyutu)
            .Take(sayfaBoyutu)
            .Select(m => new MakaleYonetimListeDto(
                m.Id, m.Baslik, m.Slug, m.Yazar.ProfilAdi, m.Konu.Ad,
                m.Durum, m.GuncellemeTarihi))
            .ToListAsync();

        return new SayfaliSonuc<MakaleYonetimListeDto>(ogeler, sayfa, sayfaBoyutu, toplam);
    }

    // Düzenleme formu için makalenin tüm alanları (taslak da olsa)
    public async Task<MakaleYonetimDetayDto?> GetirAsync(int id)
    {
        return await _context.Makales.AsNoTracking()
            .Where(m => m.Id == id)
            .Select(m => new MakaleYonetimDetayDto(
                m.Id, m.YazarId, m.KonuId, m.Baslik, m.Slug, m.Ozet, m.Icerik,
                m.Durum, m.YayinTarihi, m.GuncellemeTarihi,
                m.SeoBaslik, m.SeoAciklama, m.KapakGorseli,
                m.Etikets.Select(e => e.Id).ToList(),
                m.Terims.Select(t => t.Id).ToList(),
                m.Ssses.OrderBy(s => s.Sira)
                    .Select(s => new SssDto(s.Soru, s.Cevap)).ToList(),
                m.KodOrnegis.OrderBy(k => k.Sira)
                    .Select(k => new KodOrnegiDto(k.Dil, k.Baslik, k.Aciklama, k.Kod)).ToList()))
            .FirstOrDefaultAsync();
    }

    public async Task<YazmaSonucu<MakaleYonetimDetayDto>> OlusturAsync(MakaleYazDto dto)
    {
        var hata = await DogrulaAsync(dto);
        if (hata != null) return new(null, hata);

        var (slug, slugHata) = await SlugBelirleAsync(dto, 0, null);
        if (slugHata != null) return new(null, slugHata);

        var makale = new Makale();
        await AlanlariDoldurAsync(makale, dto, slug!);

        _context.Makales.Add(makale);
        await _context.SaveChangesAsync();

        return new(await GetirAsync(makale.Id));
    }

    public async Task<YazmaSonucu<MakaleYonetimDetayDto>> GuncelleAsync(int id, MakaleYazDto dto)
    {
        var makale = await _context.Makales
            .Include(m => m.Ssses)
            .Include(m => m.KodOrnegis)
            .Include(m => m.Etikets)
            .Include(m => m.Terims)
            .FirstOrDefaultAsync(m => m.Id == id);

        if (makale is null) return new(null, null, true);

        var hata = await DogrulaAsync(dto);
        if (hata != null) return new(null, hata);

        var (slug, slugHata) = await SlugBelirleAsync(dto, id, makale.Slug);
        if (slugHata != null) return new(null, slugHata);

        await AlanlariDoldurAsync(makale, dto, slug!);
        await _context.SaveChangesAsync();

        return new(await GetirAsync(id));
    }

    public async Task<bool> SilAsync(int id)
    {
        var makale = await _context.Makales.FindAsync(id);
        if (makale is null) return false;

        // SSS, kod örnekleri ve etiket/terim bağlantıları veri tabanında
        // ON DELETE CASCADE ile birlikte silinir
        _context.Makales.Remove(makale);
        await _context.SaveChangesAsync();
        return true;
    }

    // Seçilen yazar, konu, etiket ve terimler gerçekten var mı?
    private async Task<string?> DogrulaAsync(MakaleYazDto dto)
    {
        if (!await _context.Yazars.AnyAsync(y => y.Id == dto.YazarId))
            return "Seçilen yazar bulunamadı.";

        if (!await _context.Konus.AnyAsync(k => k.Id == dto.KonuId))
            return "Seçilen konu bulunamadı.";

        var etiketIdleri = dto.EtiketIdleri.Distinct().ToList();
        if (await _context.Etikets.CountAsync(e => etiketIdleri.Contains(e.Id)) != etiketIdleri.Count)
            return "Seçilen etiketlerden biri bulunamadı.";

        var terimIdleri = dto.TerimIdleri.Distinct().ToList();
        if (await _context.Terims.CountAsync(t => terimIdleri.Contains(t.Id)) != terimIdleri.Count)
            return "Seçilen terimlerden biri bulunamadı.";

        return null;
    }

    // Slug kuralı:
    //  - Elle yazıldıysa temizlenir, başka makalede kullanılıyorsa hata verilir.
    //  - Boşsa ve yeni makaleyse başlıktan üretilir (çakışırsa -2, -3 eklenir).
    //  - Boşsa ve güncellemeyse eski slug korunur (adres değişmesin).
    private async Task<(string? Slug, string? Hata)> SlugBelirleAsync(
        MakaleYazDto dto, int haricId, string? mevcutSlug)
    {
        if (!string.IsNullOrWhiteSpace(dto.Slug))
        {
            var elle = SlugUretici.Uret(dto.Slug);
            if (string.IsNullOrEmpty(elle))
                return (null, "Geçerli bir slug girin.");

            if (await _context.Makales.AnyAsync(m => m.Slug == elle && m.Id != haricId))
                return (null, "Bu slug başka bir makalede kullanılıyor.");

            return (elle, null);
        }

        if (mevcutSlug != null)
            return (mevcutSlug, null);

        var temel = SlugUretici.Uret(dto.Baslik);
        if (string.IsNullOrEmpty(temel)) temel = "makale";

        var aday = temel;
        var sayac = 2;
        while (await _context.Makales.AnyAsync(m => m.Slug == aday))
            aday = $"{temel}-{sayac++}";

        return (aday, null);
    }

    private async Task AlanlariDoldurAsync(Makale makale, MakaleYazDto dto, string slug)
    {
        makale.YazarId = dto.YazarId;
        makale.KonuId = dto.KonuId;
        makale.Baslik = dto.Baslik.Trim();
        makale.Slug = slug;
        makale.Ozet = dto.Ozet.Trim();
        makale.Icerik = dto.Icerik;
        makale.Durum = dto.Durum;
        makale.GuncellemeTarihi = DateTime.UtcNow;

        // Yayına alınan makalede tarih yoksa şimdiki zaman atanır
        makale.YayinTarihi = dto.Durum == Yayinda
            ? dto.YayinTarihi ?? makale.YayinTarihi ?? DateTime.UtcNow
            : dto.YayinTarihi;

        makale.SeoBaslik = string.IsNullOrWhiteSpace(dto.SeoBaslik) ? null : dto.SeoBaslik.Trim();
        makale.SeoAciklama = string.IsNullOrWhiteSpace(dto.SeoAciklama) ? null : dto.SeoAciklama.Trim();
        makale.KapakGorseli = string.IsNullOrWhiteSpace(dto.KapakGorseli) ? null : dto.KapakGorseli.Trim();

        // Etiketler ve terimler: seçilenlerle değiştirilir
        var etiketIdleri = dto.EtiketIdleri.Distinct().ToList();
        var etiketler = await _context.Etikets.Where(e => etiketIdleri.Contains(e.Id)).ToListAsync();
        makale.Etikets.Clear();
        foreach (var e in etiketler) makale.Etikets.Add(e);

        var terimIdleri = dto.TerimIdleri.Distinct().ToList();
        var terimler = await _context.Terims.Where(t => terimIdleri.Contains(t.Id)).ToListAsync();
        makale.Terims.Clear();
        foreach (var t in terimler) makale.Terims.Add(t);

        // SSS ve kod örnekleri: eskiler silinip gelen liste sırasıyla yeniden eklenir
        _context.RemoveRange(makale.Ssses.ToList());
        var sssSira = 1;
        foreach (var s in dto.Sss)
            makale.Ssses.Add(new Sss { Soru = s.Soru.Trim(), Cevap = s.Cevap.Trim(), Sira = sssSira++ });

        _context.RemoveRange(makale.KodOrnegis.ToList());
        var kodSira = 1;
        foreach (var k in dto.KodOrnekleri)
            makale.KodOrnegis.Add(new KodOrnegi
            {
                Dil = k.Dil.Trim(),
                Baslik = k.Baslik.Trim(),
                Aciklama = string.IsNullOrWhiteSpace(k.Aciklama) ? null : k.Aciklama.Trim(),
                Kod = k.Kod,
                Sira = kodSira++
            });
    }
}