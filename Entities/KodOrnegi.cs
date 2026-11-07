using System;
using System.Collections.Generic;

namespace BilgiPlatformu.Api.Entities;

public partial class KodOrnegi
{
    public int Id { get; set; }

    public int MakaleId { get; set; }

    public string Dil { get; set; } = null!;

    public string Baslik { get; set; } = null!;

    public string? Aciklama { get; set; }

    public string Kod { get; set; } = null!;

    public int Sira { get; set; }

    public virtual Makale Makale { get; set; } = null!;
}
