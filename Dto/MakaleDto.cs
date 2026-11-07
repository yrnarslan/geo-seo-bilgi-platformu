namespace BilgiPlatformu.Api.Dtos;

public record AdSlugDto(string Ad, string Slug);
public record SssDto(string Soru, string Cevap);
public record KodOrnegiDto(string Dil, string Baslik, string? Aciklama, string Kod);

public record MakaleListeDto(
    string Baslik, string Slug, string Ozet,
    DateTime? YayinTarihi, int OkumaSuresiDk,
    AdSlugDto Yazar, AdSlugDto Konu);

public record MakaleDetayDto(
    string Baslik, string Slug, string Ozet, string Icerik, string? KapakGorseli,
    DateTime? YayinTarihi, DateTime GuncellemeTarihi, int OkumaSuresiDk,
    string? SeoBaslik, string? SeoAciklama,
    AdSlugDto Yazar, AdSlugDto Konu,
    IReadOnlyList<SssDto> Sss,
    IReadOnlyList<KodOrnegiDto> KodOrnekleri,
    IReadOnlyList<AdSlugDto> Terimler,
    IReadOnlyList<AdSlugDto> Etiketler);