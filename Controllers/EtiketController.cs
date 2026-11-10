using BilgiPlatformu.Api.Dtos;
using BilgiPlatformu.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace BilgiPlatformu.Api.Controllers;

[ApiController]
[Route("api/etiketler")]
public class EtiketController(IEtiketService etiketService) : ControllerBase
{
    // GET: api/etiketler
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<EtiketListeDto>>> Listele()
    {
        return Ok(await etiketService.ListeleAsync());
    }

    // GET: api/etiketler/nextjs
    [HttpGet("{slug}")]
    public async Task<ActionResult<EtiketDetayDto>> Getir(string slug)
    {
        var etiket = await etiketService.GetirAsync(slug);

        if (etiket == null)
            return NotFound(new { message = "Aradığınız etiket bulunamadı." });

        return Ok(etiket);
    }
}