using BilgiPlatformu.Api.Dtos;

namespace BilgiPlatformu.Api.Services;

public interface ITerimService
{
    Task<IReadOnlyList<TerimListeDto>> ListeleAsync(string? harf, string? q);
    Task<TerimDetayDto?> GetirAsync(string slug);
}