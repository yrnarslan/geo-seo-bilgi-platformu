using BilgiPlatformu.Api.Dtos;

namespace BilgiPlatformu.Api.Services;

public interface IMakaleService
{
    Task<SayfaliSonuc<MakaleListeDto>> ListeleAsync(
         int sayfa, int sayfaBoyutu, string? konuSlug, string? etiketSlug, string? yazarSlug, string? terimSlug);

    Task<MakaleDetayDto?> GetirAsync(string slug);
}