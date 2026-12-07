using BilgiPlatformu.Api.Dtos;

namespace BilgiPlatformu.Api.Services;

public interface IKonuYonetimService
{
    Task<List<KonuYonetimDto>> ListeleAsync(string? q);
    Task<KonuYonetimDto?> GetirAsync(int id);
    Task<YazmaSonucu<KonuYonetimDto>> OlusturAsync(KonuYazDto dto);
    Task<YazmaSonucu<KonuYonetimDto>> GuncelleAsync(int id, KonuYazDto dto);
    Task<YazmaSonucu<bool>> SilAsync(int id);
}