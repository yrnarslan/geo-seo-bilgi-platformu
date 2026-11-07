using System;
using System.Collections.Generic;

namespace BilgiPlatformu.Api.Entities;

public partial class Makale
{
    public int Id { get; set; }

    public int YazarId { get; set; }

    public int KonuId { get; set; }

    public string Baslik { get; set; } = null!;

    public string Slug { get; set; } = null!;

    public string Ozet { get; set; } = null!;

    public string Icerik { get; set; } = null!;

    public string Durum { get; set; } = null!;

    public DateTime? YayinTarihi { get; set; }

    public DateTime GuncellemeTarihi { get; set; }

    public string? SeoBaslik { get; set; }

    public string? SeoAciklama { get; set; }

    public string? KapakGorseli { get; set; }

    public virtual ICollection<KodOrnegi> KodOrnegis { get; set; } = new List<KodOrnegi>();

    public virtual Konu Konu { get; set; } = null!;

    public virtual ICollection<Sss> Ssses { get; set; } = new List<Sss>();

    public virtual Yazar Yazar { get; set; } = null!;

    public virtual ICollection<Etiket> Etikets { get; set; } = new List<Etiket>();

    public virtual ICollection<Terim> Terims { get; set; } = new List<Terim>();
}
