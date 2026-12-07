using System.Text;
using System.Text.RegularExpressions;

namespace BilgiPlatformu.Api.Services;

public static class SlugUretici
{
    // "Next.js'te SSR ve ISR farkı" -> "next-js-te-ssr-ve-isr-farki"
    public static string Uret(string metin)
    {
        var sb = new StringBuilder();

        foreach (var c in metin.Trim())
        {
            sb.Append(c switch
            {
                'ç' or 'Ç' => 'c',
                'ğ' or 'Ğ' => 'g',
                'ı' or 'İ' or 'I' or 'î' or 'Î' => 'i',
                'ö' or 'Ö' => 'o',
                'ş' or 'Ş' => 's',
                'ü' or 'Ü' or 'û' or 'Û' => 'u',
                'â' or 'Â' => 'a',
                _ => char.ToLowerInvariant(c)
            });
        }

        return Regex.Replace(sb.ToString(), "[^a-z0-9]+", "-").Trim('-');
    }
}