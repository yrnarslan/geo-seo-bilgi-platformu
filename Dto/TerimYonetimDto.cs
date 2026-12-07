using System.ComponentModel.DataAnnotations;

namespace BilgiPlatformu.Api.Dtos;

public class TerimYazDto
{
    [Required(ErrorMessage = "Ad zorunludur.")]
    [StringLength(150, ErrorMessage = "Ad en fazla 150 karakter olabilir.")]
    public string Ad { get; set; } = "";

    [StringLength(200, ErrorMessage = "Slug en fazla 200 karakter olabilir.")]
    public string? Slug { get; set; }

    [Required(ErrorMessage = "Kısa tanım zorunludur.")]
    [StringLength(500, ErrorMessage = "Kısa tanım en fazla 500 karakter olabilir.")]
    public string KisaTanim { get; set; } = "";

    public string? UzunTanim { get; set; }

    [StringLength(120, ErrorMessage = "SEO başlığı en fazla 120 karakter olabilir.")]
    public string? SeoBaslik { get; set; }

    [StringLength(320, ErrorMessage = "SEO açıklaması en fazla 320 karakter olabilir.")]
    public string? SeoAciklama { get; set; }

    public List<int> KonuIdleri { get; set; } = new();
}

public record TerimYonetimDto(
    int Id,
    string Ad,
    string Slug,
    string KisaTanim,
    string? UzunTanim,
    string? SeoBaslik,
    string? SeoAciklama,
    List<int> KonuIdleri,
    int MakaleSayisi);