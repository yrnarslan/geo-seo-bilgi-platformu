using System.ComponentModel.DataAnnotations;

namespace BilgiPlatformu.Api.Dtos;

//gelen veri ekleme güncelleme
public class SssYazDto
{
    [Required(ErrorMessage = "Soru zorunludur.")]
    [StringLength(500)]
    public string Soru { get; set; } = null!;

    [Required(ErrorMessage = "Cevap zorunludur.")]
    public string Cevap { get; set; } = null!;
}

public class KodOrnegiYazDto
{
    [Required(ErrorMessage = "Dil zorunludur.")]
    [StringLength(40)]
    public string Dil { get; set; } = null!;

    [Required(ErrorMessage = "Kod örneği başlığı zorunludur.")]
    [StringLength(200)]
    public string Baslik { get; set; } = null!;

    [StringLength(1000)]
    public string? Aciklama { get; set; }

    [Required(ErrorMessage = "Kod zorunludur.")]
    public string Kod { get; set; } = null!;
}

public class MakaleYazDto
{
    [Range(1, int.MaxValue, ErrorMessage = "Yazar seçilmelidir.")]
    public int YazarId { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "Konu seçilmelidir.")]
    public int KonuId { get; set; }

    [Required(ErrorMessage = "Başlık zorunludur.")]
    [StringLength(250)]
    public string Baslik { get; set; } = null!;

    // boşsa başlıktan üretilir
    [StringLength(200)]
    public string? Slug { get; set; }

    [Required(ErrorMessage = "Özet zorunludur.")]
    [StringLength(600)]
    public string Ozet { get; set; } = null!;

    [Required(ErrorMessage = "İçerik zorunludur.")]
    public string Icerik { get; set; } = null!;

    [Required]
    [RegularExpression("^(taslak|yayinda)$", ErrorMessage = "Durum 'taslak' veya 'yayinda' olmalıdır.")]
    public string Durum { get; set; } = "taslak";

    public DateTime? YayinTarihi { get; set; }

    [StringLength(120)]
    public string? SeoBaslik { get; set; }

    [StringLength(320)]
    public string? SeoAciklama { get; set; }

    [StringLength(500)]
    public string? KapakGorseli { get; set; }

    public List<int> EtiketIdleri { get; set; } = new();
    public List<int> TerimIdleri { get; set; } = new();
    public List<SssYazDto> Sss { get; set; } = new();
    public List<KodOrnegiYazDto> KodOrnekleri { get; set; } = new();
}

// giden veri

public record MakaleYonetimListeDto(
    int Id, string Baslik, string Slug, string Yazar, string Konu,
    string Durum, DateTime GuncellemeTarihi);

public record MakaleYonetimDetayDto(
    int Id, int YazarId, int KonuId, string Baslik, string Slug, string Ozet, string Icerik,
    string Durum, DateTime? YayinTarihi, DateTime GuncellemeTarihi,
    string? SeoBaslik, string? SeoAciklama, string? KapakGorseli,
    IReadOnlyList<int> EtiketIdleri, IReadOnlyList<int> TerimIdleri,
    IReadOnlyList<SssDto> Sss, IReadOnlyList<KodOrnegiDto> KodOrnekleri);

public record YazmaSonucu<T>(T? Veri, string? Hata = null, bool Bulunamadi = false);