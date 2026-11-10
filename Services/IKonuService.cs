using BilgiPlatformu.Api.Dtos;

namespace BilgiPlatformu.Api.Services;

public interface IKonuService
{
    Task<IReadOnlyList<KonuListeDto>> ListeleAsync();
    Task<KonuDetayDto?> GetirAsync(string slug);
}