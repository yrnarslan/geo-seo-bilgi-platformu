namespace BilgiPlatformu.Api.Dtos;

public record SecenekDto(int Id, string Ad);

public record AdminSeceneklerDto(
    List<SecenekDto> Yazarlar,
    List<SecenekDto> Konular,
    List<SecenekDto> Etiketler,
    List<SecenekDto> Terimler);