using BilgiPlatformu.Api.Dtos;

namespace BilgiPlatformu.Api.Services;

public interface ITerimYonetimService
{
    Task<List<TerimYonetimDto>> ListeleAsync(string? q);
    Task<TerimYonetimDto?> GetirAsync(int id);
    Task<YazmaSonucu<TerimYonetimDto>> OlusturAsync(TerimYazDto dto);
    Task<YazmaSonucu<TerimYonetimDto>> GuncelleAsync(int id, TerimYazDto dto);
    Task<bool> SilAsync(int id);
}