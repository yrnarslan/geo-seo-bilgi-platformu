using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using BilgiPlatformu.Api.Data;
using BilgiPlatformu.Api.Dtos;
using BilgiPlatformu.Api.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace BilgiPlatformu.Api.Services;

public class AuthService : IAuthService
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _config;

    public AuthService(AppDbContext context, IConfiguration config)
    {
        _context = context;
        _config = config;
    }

    public async Task<GirisYanitiDto?> GirisAsync(GirisIstegiDto istek)
    {
        var email = istek.Email.Trim().ToLowerInvariant();

        var kullanici = await _context.Kullanicis.AsNoTracking()
            .FirstOrDefaultAsync(k => k.Email == email);

        // E-posta da şifre de yanlış olsa aynı yanıt 
        if (kullanici is null || !BCrypt.Net.BCrypt.Verify(istek.Sifre, kullanici.SifreOzet))
            return null;

        return TokenUret(kullanici);
    }

    private GirisYanitiDto TokenUret(Kullanici kullanici)
    {
        var sureDakika = _config.GetValue<int?>("Jwt:SureDakika") ?? 120;
        var bitis = DateTime.UtcNow.AddMinutes(sureDakika);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, kullanici.Id.ToString()),
            new Claim(ClaimTypes.Email, kullanici.Email),
            new Claim(ClaimTypes.Role, kullanici.Rol)
        };

        var anahtar = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));

        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"],
            audience: _config["Jwt:Audience"],
            claims: claims,
            expires: bitis,
            signingCredentials: new SigningCredentials(anahtar, SecurityAlgorithms.HmacSha256));

        return new GirisYanitiDto(
            new JwtSecurityTokenHandler().WriteToken(token),
            bitis, kullanici.Email, kullanici.Rol);
    }
}