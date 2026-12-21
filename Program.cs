using System.Text;
using BilgiPlatformu.Api.Data;
using BilgiPlatformu.Api.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    // Swagger'da "Authorize" düğmesiyle token girebilmek için
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Giriş yapıp aldığın token'ı yapıştır."
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            Array.Empty<string>()
        }
    });
});

// CORS: izinli adresler ayardan okunur (Cors:Origins, virgülle ayrılmış).
// Ayar yoksa yalnızca yerel geliştirme adresi izinlidir.
var izinliOriginler = (builder.Configuration["Cors:Origins"] ?? "http://localhost:3000")
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendIzinVer", policy =>
    {
        policy.WithOrigins(izinliOriginler)
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

builder.Services.AddDbContext<AppDbContext>(opt =>
    opt.UseSqlServer(builder.Configuration.GetConnectionString("Default")));

// JWT kimlik doğrulama
var jwtKey = builder.Configuration["Jwt:Key"]
    ?? throw new InvalidOperationException("Jwt:Key ayarı bulunamadı. user-secrets ile ekleyin.");

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidateAudience = true,
            ValidAudience = builder.Configuration["Jwt:Audience"],
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ClockSkew = TimeSpan.FromMinutes(1)
        };
    });
builder.Services.AddAuthorization();

builder.Services.AddScoped<IMakaleService, MakaleService>();
builder.Services.AddScoped<IKonuService, KonuService>();
builder.Services.AddScoped<ITerimService, TerimService>();
builder.Services.AddScoped<IEtiketService, EtiketService>();
builder.Services.AddScoped<IYazarService, YazarService>();
builder.Services.AddScoped<IAramaService, AramaService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IMakaleYonetimService, MakaleYonetimService>();
builder.Services.AddScoped<IEtiketYonetimService, EtiketYonetimService>();
builder.Services.AddScoped<IYazarYonetimService, YazarYonetimService>();
builder.Services.AddScoped<ITerimYonetimService, TerimYonetimService>();
builder.Services.AddScoped<IKonuYonetimService, KonuYonetimService>();
builder.Services.AddScoped<ISitemapService, SitemapService>();
builder.Services.AddScoped<ISecenekService, SecenekService>();
var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// app.UseHttpsRedirection();  Hosting tarafında HTTPS etkinleşince açılabilir

app.UseCors("FrontendIzinVer");

app.UseAuthentication();   
app.UseAuthorization();

app.MapControllers();

await AdminSeeder.SeedAsync(app.Services);

app.Run();