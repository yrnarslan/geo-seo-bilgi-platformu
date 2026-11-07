using System;
using System.Collections.Generic;

namespace BilgiPlatformu.Api.Entities;

public partial class Yazar
{
    public int Id { get; set; }

    public string ProfilAdi { get; set; } = null!;

    public string Slug { get; set; } = null!;

    public string? Biyografi { get; set; }

    public string? ProfilFotografi { get; set; }

    public string? SosyalMedya { get; set; }

    public virtual ICollection<Makale> Makales { get; set; } = new List<Makale>();
}
