namespace BilgiPlatformu.Api.Dtos;

public record YazarListeDto(string Ad, string Slug, string? ProfilFotografi, int MakaleSayisi);

public record YazarDetayDto(
    string Ad, string Slug, string? Biyografi, string? ProfilFotografi,
    string? SosyalMedya, int MakaleSayisi);