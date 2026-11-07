using System;
using System.Collections.Generic;

namespace BilgiPlatformu.Api.Entities;

public partial class Kullanici
{
    public int Id { get; set; }

    public string Email { get; set; } = null!;

    public string SifreOzet { get; set; } = null!;

    public string Rol { get; set; } = null!;

    public DateTime OlusturmaTarihi { get; set; }
}
