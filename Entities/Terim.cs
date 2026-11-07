using System;
using System.Collections.Generic;

namespace BilgiPlatformu.Api.Entities;

public partial class Terim
{
    public int Id { get; set; }

    public string Ad { get; set; } = null!;

    public string Slug { get; set; } = null!;

    public string KisaTanim { get; set; } = null!;

    public string? UzunTanim { get; set; }

    public string? SeoBaslik { get; set; }

    public string? SeoAciklama { get; set; }

    public virtual ICollection<Konu> Konus { get; set; } = new List<Konu>();

    public virtual ICollection<Makale> Makales { get; set; } = new List<Makale>();
}
