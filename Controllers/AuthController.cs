using System.Security.Claims;
using BilgiPlatformu.Api.Dtos;
using BilgiPlatformu.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BilgiPlatformu.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(IAuthService authService) : ControllerBase
{
    // POST: api/auth/giris
    [HttpPost("giris")]
    public async Task<ActionResult<GirisYanitiDto>> Giris(GirisIstegiDto istek)
    {
        var yanit = await authService.GirisAsync(istek);

        if (yanit is null)
            return Unauthorized(new { message = "E-posta veya şifre hatalı." });

        return Ok(yanit);
    }

    // GET: api/auth/ben giriş yapmış kullanıcının bilgisi
    [Authorize]
    [HttpGet("ben")]
    public IActionResult Ben()
    {
        return Ok(new
        {
            Email = User.FindFirstValue(ClaimTypes.Email),
            Rol = User.FindFirstValue(ClaimTypes.Role)
        });
    }
}