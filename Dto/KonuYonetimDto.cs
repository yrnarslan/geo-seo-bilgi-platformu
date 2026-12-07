using System.ComponentModel.DataAnnotations;

namespace BilgiPlatformu.Api.Dtos;

public class KonuYazDto
{
    public int? UstKonuId { get; set; }

    [Required(ErrorMessage = "Ad zorunludur.")]
    [StringLength(150, ErrorMessage = "Ad en fazla 150 karakter olabilir.")]
    public string Ad { get; set; } = "";

    [StringLength(200, ErrorMessage = "Slug en fazla 200 karakter olabilir.")]
    public string? Slug { get; set; }

    [StringLength(1000, ErrorMessage = "Açıklama en fazla 1000 karakter olabilir.")]
    public string? Aciklama { get; set; }

    [StringLength(500, ErrorMessage = "Görsel adresi en fazla 500 karakter olabilir.")]
    public string? Gorsel { get; set; }

    [StringLength(120, ErrorMessage = "SEO başlığı en fazla 120 karakter olabilir.")]
    public string? SeoBaslik { get; set; }

    [StringLength(320, ErrorMessage = "SEO açıklaması en fazla 320 karakter olabilir.")]
    public string? SeoAciklama { get; set; }
}

public record KonuYonetimDto(
    int Id,
    int? UstKonuId,
    string? UstKonuAdi,
    string Ad,
    string Slug,
    string? Aciklama,
    string? Gorsel,
    string? SeoBaslik,
    string? SeoAciklama,
    int MakaleSayisi,
    int AltKonuSayisi);