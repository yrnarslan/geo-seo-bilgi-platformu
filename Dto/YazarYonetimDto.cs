using System.ComponentModel.DataAnnotations;

namespace BilgiPlatformu.Api.Dtos;

public class YazarYazDto
{
    [Required(ErrorMessage = "Profil adı zorunludur.")]
    [StringLength(150, ErrorMessage = "Profil adı en fazla 150 karakter olabilir.")]
    public string ProfilAdi { get; set; } = "";

    [StringLength(200, ErrorMessage = "Slug en fazla 200 karakter olabilir.")]
    public string? Slug { get; set; }

    public string? Biyografi { get; set; }

    [StringLength(500, ErrorMessage = "Profil fotoğrafı adresi en fazla 500 karakter olabilir.")]
    public string? ProfilFotografi { get; set; }

    public string? SosyalMedya { get; set; }
}

public record YazarYonetimDto(
    int Id,
    string ProfilAdi,
    string Slug,
    string? Biyografi,
    string? ProfilFotografi,
    string? SosyalMedya,
    int MakaleSayisi);