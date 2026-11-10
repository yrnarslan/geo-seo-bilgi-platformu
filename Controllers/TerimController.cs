using BilgiPlatformu.Api.Dtos;
using BilgiPlatformu.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace BilgiPlatformu.Api.Controllers;

[ApiController]
[Route("api/terimler")]
public class TerimController(ITerimService terimService) : ControllerBase
{
    // GET: api/terimler?harf=S&q=render
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<TerimListeDto>>> Listele(
        [FromQuery] string? harf = null, [FromQuery] string? q = null)
    {
        return Ok(await terimService.ListeleAsync(harf, q));
    }

    // GET: api/terimler/ssr
    [HttpGet("{slug}")]
    public async Task<ActionResult<TerimDetayDto>> Getir(string slug)
    {
        var terim = await terimService.GetirAsync(slug);

        if (terim == null)
            return NotFound(new { message = "Aradığınız terim bulunamadı." });

        return Ok(terim);
    }
}