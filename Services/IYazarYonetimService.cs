using BilgiPlatformu.Api.Dtos;

namespace BilgiPlatformu.Api.Services;

public interface IYazarYonetimService
{
    Task<List<YazarYonetimDto>> ListeleAsync(string? q);
    Task<YazarYonetimDto?> GetirAsync(int id);
    Task<YazmaSonucu<YazarYonetimDto>> OlusturAsync(YazarYazDto dto);
    Task<YazmaSonucu<YazarYonetimDto>> GuncelleAsync(int id, YazarYazDto dto);
    Task<YazmaSonucu<bool>> SilAsync(int id);
}