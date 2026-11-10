using BilgiPlatformu.Api.Dtos;
using BilgiPlatformu.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace BilgiPlatformu.Api.Controllers;

[ApiController]
[Route("api/yazarlar")]
public class YazarController(IYazarService yazarService) : ControllerBase
{
    // GET: api/yazarlar
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<YazarListeDto>>> Listele()
    {
        return Ok(await yazarService.ListeleAsync());
    }

    // GET: api/yazarlar/deniz-yilmaz
    [HttpGet("{slug}")]
    public async Task<ActionResult<YazarDetayDto>> Getir(string slug)
    {
        var yazar = await yazarService.GetirAsync(slug);

        if (yazar == null)
            return NotFound(new { message = "Aradığınız yazar bulunamadı." });

        return Ok(yazar);
    }
}