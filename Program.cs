using BilgiPlatformu.Api.Data;
using BilgiPlatformu.Api.Services;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// CORS politikası (Next.js için)
builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendIzinVer", policy =>
    {
        policy.WithOrigins("http://localhost:3000")   // canlıda gerçek alan adı yazılacak
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

builder.Services.AddDbContext<AppDbContext>(opt =>
    opt.UseSqlServer(builder.Configuration.GetConnectionString("Default")));

builder.Services.AddScoped<IMakaleService, MakaleService>();
builder.Services.AddScoped<IKonuService, KonuService>();
builder.Services.AddScoped<ITerimService, TerimService>();
builder.Services.AddScoped<IEtiketService, EtiketService>();
builder.Services.AddScoped<IYazarService, YazarService>();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// app.UseHttpsRedirection(); // Geliştirmede kapalı, canlıda açılacak

app.UseCors("FrontendIzinVer");

app.MapControllers();

app.Run();