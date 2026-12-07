using BilgiPlatformu.Api.Dtos;

namespace BilgiPlatformu.Api.Services;

public interface IAramaService
{
    Task<AramaSonucDto> AraAsync(string q);
}