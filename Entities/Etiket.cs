using System;
using System.Collections.Generic;

namespace BilgiPlatformu.Api.Entities;

public partial class Etiket
{
    public int Id { get; set; }

    public string Ad { get; set; } = null!;

    public string Slug { get; set; } = null!;

    public virtual ICollection<Makale> Makales { get; set; } = new List<Makale>();
}
