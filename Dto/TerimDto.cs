namespace BilgiPlatformu.Api.Dtos;

public record TerimListeDto(string Ad, string Slug, string KisaTanim);

public record TerimDetayDto(
    string Ad, string Slug, string KisaTanim, string? UzunTanim,
    string? SeoBaslik, string? SeoAciklama, int MakaleSayisi,
    IReadOnlyList<AdSlugDto> Konular,
    IReadOnlyList<AdSlugDto> IliskiliTerimler);