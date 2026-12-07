using BilgiPlatformu.Api.Dtos;
using BilgiPlatformu.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace BilgiPlatformu.Api.Controllers;

[ApiController]
[Route("api/ara")]
public class AramaController(IAramaService aramaService) : ControllerBase
{
    // GET: api/ara?q=ssr
    [HttpGet]
    public async Task<ActionResult<AramaSonucDto>> Ara([FromQuery] string? q)
    {
        if (string.IsNullOrWhiteSpace(q) || q.Trim().Length < 2)
            return BadRequest(new { message = "Arama için en az 2 karakter girin." });

        // Çok uzun sorguları kısıtla
        if (q.Length > 100) q = q[..100];

        return Ok(await aramaService.AraAsync(q));
    }
}