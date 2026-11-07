using System;
using System.Collections.Generic;

namespace BilgiPlatformu.Api.Entities;

public partial class Konu
{
    public int Id { get; set; }

    public int? UstKonuId { get; set; }

    public string Ad { get; set; } = null!;

    public string Slug { get; set; } = null!;

    public string? Aciklama { get; set; }

    public string? Gorsel { get; set; }

    public string? SeoBaslik { get; set; }

    public string? SeoAciklama { get; set; }

    public virtual ICollection<Konu> InverseUstKonu { get; set; } = new List<Konu>();

    public virtual ICollection<Makale> Makales { get; set; } = new List<Makale>();

    public virtual Konu? UstKonu { get; set; }

    public virtual ICollection<Terim> Terims { get; set; } = new List<Terim>();
}
