using BilgiPlatformu.Api.Dtos;

namespace BilgiPlatformu.Api.Services;

public interface IMakaleYonetimService
{
    Task<SayfaliSonuc<MakaleYonetimListeDto>> ListeleAsync(
        int sayfa, int sayfaBoyutu, string? q, string? durum,
        DateTime? guncellemeBaslangic, DateTime? guncellemeBitis);

    Task<MakaleYonetimDetayDto?> GetirAsync(int id);

    Task<YazmaSonucu<MakaleYonetimDetayDto>> OlusturAsync(MakaleYazDto dto);

    Task<YazmaSonucu<MakaleYonetimDetayDto>> GuncelleAsync(int id, MakaleYazDto dto);

    Task<bool> SilAsync(int id);
}