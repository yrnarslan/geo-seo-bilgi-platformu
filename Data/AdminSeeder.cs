using BilgiPlatformu.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace BilgiPlatformu.Api.Data;

public static class AdminSeeder
{
    // uygulama ilk açıldığında admin olmadığı durumda girdiğim bilgilerle admin oluşturacak
    public static async Task SeedAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();
        var logger = scope.ServiceProvider.GetRequiredService<ILoggerFactory>().CreateLogger("AdminSeeder");

        if (await context.Kullanicis.AnyAsync(k => k.Rol == "admin"))
            return;

        var email = config["Admin:Email"];
        var sifre = config["Admin:Password"];

        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(sifre))
        {
            logger.LogWarning("Admin:Email veya Admin:Password ayarı yok, ilk admin oluşturulmadı.");
            return;
        }

        context.Kullanicis.Add(new Kullanici
        {
            Email = email.Trim().ToLowerInvariant(),
            SifreOzet = BCrypt.Net.BCrypt.HashPassword(sifre),
            Rol = "admin",
            OlusturmaTarihi = DateTime.UtcNow
        });

        await context.SaveChangesAsync();
        logger.LogInformation("İlk admin hesabı oluşturuldu.");
    }
}