using BilgiPlatformu.Api.Dtos;
using BilgiPlatformu.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace BilgiPlatformu.Api.Controllers;

[ApiController]
[Route("api/konular")]
public class KonuController(IKonuService konuService) : ControllerBase
{
    // GET: api/konular (Tüm ana konuları listele)
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<KonuListeDto>>> Listele()
    {
        var konular = await konuService.ListeleAsync();
        return Ok(konular);
    }

    // GET: api/konular/frontend (Slug değerine göre konu detayını getir)
    [HttpGet("{slug}")]
    public async Task<ActionResult<KonuDetayDto>> Getir(string slug)
    {
        var konu = await konuService.GetirAsync(slug);

        if (konu == null)
            return NotFound(new { message = "Aradığınız konu bulunamadı." });

        return Ok(konu);
    }
}