namespace BilgiPlatformu.Api.Services;

public static class OkumaSuresiHesaplayici
{
    // Yaklaşık süre dk da 1200 karakter
    public static int Hesapla(int karakterSayisi)
        => Math.Max(1, (int)Math.Ceiling(karakterSayisi / 1200.0));
}