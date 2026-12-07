namespace BilgiPlatformu.Api.Dtos;

public record SitemapOgeDto(string Slug, DateTime GuncellemeTarihi);

public record SitemapDto(
    List<SitemapOgeDto> Makaleler,
    List<SitemapOgeDto> Konular,
    List<SitemapOgeDto> Terimler,
    List<SitemapOgeDto> Yazarlar,
    List<SitemapOgeDto> Etiketler);