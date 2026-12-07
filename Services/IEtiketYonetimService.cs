using BilgiPlatformu.Api.Dtos;

namespace BilgiPlatformu.Api.Services;

public interface IEtiketYonetimService
{
    Task<List<EtiketYonetimDto>> ListeleAsync(string? q);
    Task<EtiketYonetimDto?> GetirAsync(int id);
    Task<YazmaSonucu<EtiketYonetimDto>> OlusturAsync(EtiketYazDto dto);
    Task<YazmaSonucu<EtiketYonetimDto>> GuncelleAsync(int id, EtiketYazDto dto);
    Task<bool> SilAsync(int id);
}