using System.ComponentModel.DataAnnotations;

namespace BilgiPlatformu.Api.Dtos;

public class EtiketYazDto
{
    [Required(ErrorMessage = "Ad zorunludur.")]
    [StringLength(100, ErrorMessage = "Ad en fazla 100 karakter olabilir.")]
    public string Ad { get; set; } = "";

    [StringLength(200, ErrorMessage = "Slug en fazla 200 karakter olabilir.")]
    public string? Slug { get; set; }
}

public record EtiketYonetimDto(int Id, string Ad, string Slug, int MakaleSayisi);