using BilgiPlatformu.Api.Dtos;
using BilgiPlatformu.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace BilgiPlatformu.Api.Controllers;

[ApiController]
[Route("api/makaleler")]
public class MakaleController(IMakaleService servis) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<SayfaliSonuc<MakaleListeDto>>> Liste(
        [FromQuery] int sayfa = 1, [FromQuery] int sayfaBoyutu = 10,
        [FromQuery] string? konu = null, [FromQuery] string? etiket = null,
        [FromQuery] string? yazar = null)
    {
        sayfa = Math.Max(1, sayfa);
        sayfaBoyutu = Math.Clamp(sayfaBoyutu, 1, 50);
        return await servis.ListeleAsync(sayfa, sayfaBoyutu, konu, etiket, yazar);
    }

    [HttpGet("{slug}")]
    public async Task<ActionResult<MakaleDetayDto>> Getir(string slug)
    {
        var makale = await servis.GetirAsync(slug);
        return makale is null ? NotFound() : makale;
    }
}