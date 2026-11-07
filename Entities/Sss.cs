using System;
using System.Collections.Generic;

namespace BilgiPlatformu.Api.Entities;

public partial class Sss
{
    public int Id { get; set; }

    public int MakaleId { get; set; }

    public string Soru { get; set; } = null!;

    public string Cevap { get; set; } = null!;

    public int Sira { get; set; }

    public virtual Makale Makale { get; set; } = null!;
}
