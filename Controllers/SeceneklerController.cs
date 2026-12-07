using BilgiPlatformu.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BilgiPlatformu.Api.Controllers;

[ApiController]
[Route("api/admin/secenekler")]
[Authorize(Roles = "admin")]
public class SeceneklerController : ControllerBase
{
    private readonly ISecenekService _servis;

    public SeceneklerController(ISecenekService servis)
    {
        _servis = servis;
    }

    [HttpGet]
    public async Task<IActionResult> Getir()
    {
        return Ok(await _servis.GetirAsync());
    }
}