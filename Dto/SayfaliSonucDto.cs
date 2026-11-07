namespace BilgiPlatformu.Api.Dtos;

public record SayfaliSonuc<T>(IReadOnlyList<T> Ogeler, int Sayfa, int SayfaBoyutu, int ToplamKayit)
{
    public int ToplamSayfa => (int)Math.Ceiling(ToplamKayit / (double)SayfaBoyutu);
}