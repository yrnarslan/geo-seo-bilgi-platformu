using BilgiPlatformu.Api.Dtos;
using BilgiPlatformu.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BilgiPlatformu.Api.Controllers;

[ApiController]
[Route("api/admin/makaleler")]
[Authorize(Roles = "admin")]
public class MakaleYonetimController(IMakaleYonetimService servis) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<SayfaliSonuc<MakaleYonetimListeDto>>> Liste(
        [FromQuery] int sayfa = 1, [FromQuery] int sayfaBoyutu = 10,
        [FromQuery] string? q = null, [FromQuery] string? durum = null,
        [FromQuery] DateTime? guncellemeBaslangic = null,
        [FromQuery] DateTime? guncellemeBitis = null)
    {
        sayfa = Math.Max(1, sayfa);
        sayfaBoyutu = Math.Clamp(sayfaBoyutu, 1, 50);
        return await servis.ListeleAsync(
            sayfa, sayfaBoyutu, q, durum, guncellemeBaslangic, guncellemeBitis);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<MakaleYonetimDetayDto>> Getir(int id)
    {
        var makale = await servis.GetirAsync(id);
        return makale is null
            ? NotFound(new { message = "Makale bulunamadı." })
            : Ok(makale);
    }

    [HttpPost]
    public async Task<ActionResult<MakaleYonetimDetayDto>> Olustur(MakaleYazDto dto)
    {
        var sonuc = await servis.OlusturAsync(dto);

        if (sonuc.Hata != null)
            return BadRequest(new { message = sonuc.Hata });

        return CreatedAtAction(nameof(Getir), new { id = sonuc.Veri!.Id }, sonuc.Veri);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<MakaleYonetimDetayDto>> Guncelle(int id, MakaleYazDto dto)
    {
        var sonuc = await servis.GuncelleAsync(id, dto);

        if (sonuc.Bulunamadi)
            return NotFound(new { message = "Makale bulunamadı." });
        if (sonuc.Hata != null)
            return BadRequest(new { message = sonuc.Hata });

        return Ok(sonuc.Veri);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Sil(int id)
    {
        var silindi = await servis.SilAsync(id);
        return silindi
            ? NoContent()
            : NotFound(new { message = "Makale bulunamadı." });
    }
}