using BilgiPlatformu.Api.Dtos;

namespace BilgiPlatformu.Api.Services;

public interface IYazarService
{
    Task<IReadOnlyList<YazarListeDto>> ListeleAsync();
    Task<YazarDetayDto?> GetirAsync(string slug);
}