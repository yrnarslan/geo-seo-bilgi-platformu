namespace BilgiPlatformu.Api.Dtos;

public record AramaGrubu<T>(int Toplam, IReadOnlyList<T> Ogeler);

public record AramaSonucDto(
    string Sorgu,
    int ToplamSonuc,
    AramaGrubu<MakaleListeDto> Makaleler,
    AramaGrubu<TerimListeDto> Terimler,
    AramaGrubu<KonuListeDto> Konular,
    AramaGrubu<YazarListeDto> Yazarlar);