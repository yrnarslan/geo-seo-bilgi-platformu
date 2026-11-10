namespace BilgiPlatformu.Api.Dtos;

public record EtiketListeDto(string Ad, string Slug, int MakaleSayisi);

public record EtiketDetayDto(
    string Ad, string Slug, int MakaleSayisi,
    IReadOnlyList<AdSlugDto> IlgiliEtiketler);