using BilgiPlatformu.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace BilgiPlatformu.Api.Controllers;

[ApiController]
[Route("api/sitemap")]
public class SitemapController : ControllerBase
{
    private readonly ISitemapService _servis;

    public SitemapController(ISitemapService servis)
    {
        _servis = servis;
    }

    [HttpGet]
    public async Task<IActionResult> Getir()
    {
        return Ok(await _servis.GetirAsync());
    }
}