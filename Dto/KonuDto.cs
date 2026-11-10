namespace BilgiPlatformu.Api.Dtos;

public record KonuListeDto(
    string Ad, string Slug, string? Aciklama, string? Gorsel,
    int MakaleSayisi, int AltKonuSayisi);

public record KonuDetayDto(
    string Ad, string Slug, string? Aciklama, string? Gorsel,
    string? SeoBaslik, string? SeoAciklama,
    AdSlugDto? UstKonu, int MakaleSayisi,
    IReadOnlyList<AdSlugDto> AltKonular,
    IReadOnlyList<AdSlugDto> Terimler);