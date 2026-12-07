using BilgiPlatformu.Api.Dtos;
using BilgiPlatformu.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BilgiPlatformu.Api.Controllers;

[ApiController]
[Route("api/admin/konular")]
[Authorize(Roles = "admin")]
public class KonuYonetimController : ControllerBase
{
    private readonly IKonuYonetimService _servis;

    public KonuYonetimController(IKonuYonetimService servis)
    {
        _servis = servis;
    }

    [HttpGet]
    public async Task<IActionResult> Listele([FromQuery] string? q)
    {
        return Ok(await _servis.ListeleAsync(q));
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Getir(int id)
    {
        var konu = await _servis.GetirAsync(id);
        if (konu == null)
            return NotFound(new { message = "Konu bulunamadı." });

        return Ok(konu);
    }

    [HttpPost]
    public async Task<IActionResult> Olustur([FromBody] KonuYazDto dto)
    {
        var sonuc = await _servis.OlusturAsync(dto);
        if (sonuc.Hata != null)
            return BadRequest(new { message = sonuc.Hata });

        return CreatedAtAction(nameof(Getir), new { id = sonuc.Veri!.Id }, sonuc.Veri);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Guncelle(int id, [FromBody] KonuYazDto dto)
    {
        var sonuc = await _servis.GuncelleAsync(id, dto);
        if (sonuc.Bulunamadi)
            return NotFound(new { message = sonuc.Hata });
        if (sonuc.Hata != null)
            return BadRequest(new { message = sonuc.Hata });

        return Ok(sonuc.Veri);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Sil(int id)
    {
        var sonuc = await _servis.SilAsync(id);
        if (sonuc.Bulunamadi)
            return NotFound(new { message = sonuc.Hata });
        if (sonuc.Hata != null)
            return BadRequest(new { message = sonuc.Hata });

        return NoContent();
    }
}