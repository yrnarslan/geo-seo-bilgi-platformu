using BilgiPlatformu.Api.Dtos;

namespace BilgiPlatformu.Api.Services;

public interface ISitemapService
{
    Task<SitemapDto> GetirAsync();
}