using System.ComponentModel.DataAnnotations;

namespace BilgiPlatformu.Api.Dtos;

public class GirisIstegiDto
{
    [Required(ErrorMessage = "E-posta zorunludur.")]
    [EmailAddress(ErrorMessage = "Geçerli bir e-posta girin.")]
    [StringLength(255)]
    public string Email { get; set; } = null!;

    [Required(ErrorMessage = "Şifre zorunludur.")]
    [StringLength(100)]
    public string Sifre { get; set; } = null!;
}

public record GirisYanitiDto(string Token, DateTime BitisTarihi, string Email, string Rol);