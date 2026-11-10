using BilgiPlatformu.Api.Dtos;

namespace BilgiPlatformu.Api.Services;

public interface IEtiketService
{
    Task<IReadOnlyList<EtiketListeDto>> ListeleAsync();
    Task<EtiketDetayDto?> GetirAsync(string slug);
}