using System;
using System.Collections.Generic;
using BilgiPlatformu.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace BilgiPlatformu.Api.Data;

public partial class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public virtual DbSet<Etiket> Etikets { get; set; }

    public virtual DbSet<KodOrnegi> KodOrnegis { get; set; }

    public virtual DbSet<Konu> Konus { get; set; }

    public virtual DbSet<Kullanici> Kullanicis { get; set; }

    public virtual DbSet<Makale> Makales { get; set; }

    public virtual DbSet<Sss> Ssses { get; set; }

    public virtual DbSet<Terim> Terims { get; set; }

    public virtual DbSet<Yazar> Yazars { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Etiket>(entity =>
        {
            entity.ToTable("etiket");

            entity.HasIndex(e => e.Slug, "UQ_etiket_slug").IsUnique();

            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.Ad)
                .HasMaxLength(100)
                .HasColumnName("ad");
            entity.Property(e => e.Slug)
                .HasMaxLength(200)
                .HasColumnName("slug");
        });

        modelBuilder.Entity<KodOrnegi>(entity =>
        {
            entity.ToTable("kod_ornegi");

            entity.HasIndex(e => new { e.MakaleId, e.Sira }, "IX_kod_ornegi_makale");

            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.Aciklama)
                .HasMaxLength(1000)
                .HasColumnName("aciklama");
            entity.Property(e => e.Baslik)
                .HasMaxLength(200)
                .HasColumnName("baslik");
            entity.Property(e => e.Dil)
                .HasMaxLength(40)
                .HasColumnName("dil");
            entity.Property(e => e.Kod).HasColumnName("kod");
            entity.Property(e => e.MakaleId).HasColumnName("makale_id");
            entity.Property(e => e.Sira).HasColumnName("sira");

            entity.HasOne(d => d.Makale).WithMany(p => p.KodOrnegis)
                .HasForeignKey(d => d.MakaleId)
                .HasConstraintName("FK_kod_ornegi_makale");
        });

        modelBuilder.Entity<Konu>(entity =>
        {
            entity.ToTable("konu");

            entity.HasIndex(e => e.UstKonuId, "IX_konu_ust_konu");

            entity.HasIndex(e => e.Slug, "UQ_konu_slug").IsUnique();

            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.Aciklama)
                .HasMaxLength(1000)
                .HasColumnName("aciklama");
            entity.Property(e => e.Ad)
                .HasMaxLength(150)
                .HasColumnName("ad");
            entity.Property(e => e.Gorsel)
                .HasMaxLength(500)
                .HasColumnName("gorsel");
            entity.Property(e => e.SeoAciklama)
                .HasMaxLength(320)
                .HasColumnName("seo_aciklama");
            entity.Property(e => e.SeoBaslik)
                .HasMaxLength(120)
                .HasColumnName("seo_baslik");
            entity.Property(e => e.Slug)
                .HasMaxLength(200)
                .HasColumnName("slug");
            entity.Property(e => e.UstKonuId).HasColumnName("ust_konu_id");

            entity.HasOne(d => d.UstKonu).WithMany(p => p.InverseUstKonu)
                .HasForeignKey(d => d.UstKonuId)
                .HasConstraintName("FK_konu_ust_konu");

            entity.HasMany(d => d.Terims).WithMany(p => p.Konus)
                .UsingEntity<Dictionary<string, object>>(
                    "KonuTerim",
                    r => r.HasOne<Terim>().WithMany()
                        .HasForeignKey("TerimId")
                        .HasConstraintName("FK_konu_terim_terim"),
                    l => l.HasOne<Konu>().WithMany()
                        .HasForeignKey("KonuId")
                        .HasConstraintName("FK_konu_terim_konu"),
                    j =>
                    {
                        j.HasKey("KonuId", "TerimId");
                        j.ToTable("konu_terim");
                        j.HasIndex(new[] { "TerimId" }, "IX_konu_terim_terim");
                        j.IndexerProperty<int>("KonuId").HasColumnName("konu_id");
                        j.IndexerProperty<int>("TerimId").HasColumnName("terim_id");
                    });
        });

        modelBuilder.Entity<Kullanici>(entity =>
        {
            entity.ToTable("kullanici");

            entity.HasIndex(e => e.Email, "UQ_kullanici_email").IsUnique();

            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.Email)
                .HasMaxLength(255)
                .HasColumnName("email");
            entity.Property(e => e.OlusturmaTarihi)
                .HasDefaultValueSql("(sysutcdatetime())")
                .HasColumnName("olusturma_tarihi");
            entity.Property(e => e.Rol)
                .HasMaxLength(30)
                .HasColumnName("rol");
            entity.Property(e => e.SifreOzet)
                .HasMaxLength(255)
                .HasColumnName("sifre_ozet");
        });

        modelBuilder.Entity<Makale>(entity =>
        {
            entity.ToTable("makale");

            entity.HasIndex(e => new { e.Durum, e.YayinTarihi }, "IX_makale_durum_tarih").IsDescending(false, true);

            entity.HasIndex(e => e.KonuId, "IX_makale_konu");

            entity.HasIndex(e => e.YazarId, "IX_makale_yazar");

            entity.HasIndex(e => e.Slug, "UQ_makale_slug").IsUnique();

            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.Baslik)
                .HasMaxLength(250)
                .HasColumnName("baslik");
            entity.Property(e => e.Durum)
                .HasMaxLength(20)
                .HasDefaultValue("taslak")
                .HasColumnName("durum");
            entity.Property(e => e.GuncellemeTarihi)
                .HasDefaultValueSql("(sysutcdatetime())")
                .HasColumnName("guncelleme_tarihi");
            entity.Property(e => e.Icerik).HasColumnName("icerik");
            entity.Property(e => e.KapakGorseli)
                .HasMaxLength(500)
                .HasColumnName("kapak_gorseli");
            entity.Property(e => e.KonuId).HasColumnName("konu_id");
            entity.Property(e => e.Ozet)
                .HasMaxLength(600)
                .HasColumnName("ozet");
            entity.Property(e => e.SeoAciklama)
                .HasMaxLength(320)
                .HasColumnName("seo_aciklama");
            entity.Property(e => e.SeoBaslik)
                .HasMaxLength(120)
                .HasColumnName("seo_baslik");
            entity.Property(e => e.Slug)
                .HasMaxLength(200)
                .HasColumnName("slug");
            entity.Property(e => e.YayinTarihi).HasColumnName("yayin_tarihi");
            entity.Property(e => e.YazarId).HasColumnName("yazar_id");

            entity.HasOne(d => d.Konu).WithMany(p => p.Makales)
                .HasForeignKey(d => d.KonuId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_makale_konu");

            entity.HasOne(d => d.Yazar).WithMany(p => p.Makales)
                .HasForeignKey(d => d.YazarId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_makale_yazar");

            entity.HasMany(d => d.Etikets).WithMany(p => p.Makales)
                .UsingEntity<Dictionary<string, object>>(
                    "MakaleEtiket",
                    r => r.HasOne<Etiket>().WithMany()
                        .HasForeignKey("EtiketId")
                        .HasConstraintName("FK_makale_etiket_etiket"),
                    l => l.HasOne<Makale>().WithMany()
                        .HasForeignKey("MakaleId")
                        .HasConstraintName("FK_makale_etiket_makale"),
                    j =>
                    {
                        j.HasKey("MakaleId", "EtiketId");
                        j.ToTable("makale_etiket");
                        j.HasIndex(new[] { "EtiketId" }, "IX_makale_etiket_etiket");
                        j.IndexerProperty<int>("MakaleId").HasColumnName("makale_id");
                        j.IndexerProperty<int>("EtiketId").HasColumnName("etiket_id");
                    });

            entity.HasMany(d => d.Terims).WithMany(p => p.Makales)
                .UsingEntity<Dictionary<string, object>>(
                    "MakaleTerim",
                    r => r.HasOne<Terim>().WithMany()
                        .HasForeignKey("TerimId")
                        .HasConstraintName("FK_makale_terim_terim"),
                    l => l.HasOne<Makale>().WithMany()
                        .HasForeignKey("MakaleId")
                        .HasConstraintName("FK_makale_terim_makale"),
                    j =>
                    {
                        j.HasKey("MakaleId", "TerimId");
                        j.ToTable("makale_terim");
                        j.HasIndex(new[] { "TerimId" }, "IX_makale_terim_terim");
                        j.IndexerProperty<int>("MakaleId").HasColumnName("makale_id");
                        j.IndexerProperty<int>("TerimId").HasColumnName("terim_id");
                    });
        });

        modelBuilder.Entity<Sss>(entity =>
        {
            entity.ToTable("sss");

            entity.HasIndex(e => new { e.MakaleId, e.Sira }, "IX_sss_makale");

            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.Cevap).HasColumnName("cevap");
            entity.Property(e => e.MakaleId).HasColumnName("makale_id");
            entity.Property(e => e.Sira).HasColumnName("sira");
            entity.Property(e => e.Soru)
                .HasMaxLength(500)
                .HasColumnName("soru");

            entity.HasOne(d => d.Makale).WithMany(p => p.Ssses)
                .HasForeignKey(d => d.MakaleId)
                .HasConstraintName("FK_sss_makale");
        });

        modelBuilder.Entity<Terim>(entity =>
        {
            entity.ToTable("terim");

            entity.HasIndex(e => e.Slug, "UQ_terim_slug").IsUnique();

            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.Ad)
                .HasMaxLength(150)
                .HasColumnName("ad");
            entity.Property(e => e.KisaTanim)
                .HasMaxLength(500)
                .HasColumnName("kisa_tanim");
            entity.Property(e => e.SeoAciklama)
                .HasMaxLength(320)
                .HasColumnName("seo_aciklama");
            entity.Property(e => e.SeoBaslik)
                .HasMaxLength(120)
                .HasColumnName("seo_baslik");
            entity.Property(e => e.Slug)
                .HasMaxLength(200)
                .HasColumnName("slug");
            entity.Property(e => e.UzunTanim).HasColumnName("uzun_tanim");
        });

        modelBuilder.Entity<Yazar>(entity =>
        {
            entity.ToTable("yazar");

            entity.HasIndex(e => e.Slug, "UQ_yazar_slug").IsUnique();

            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.Biyografi).HasColumnName("biyografi");
            entity.Property(e => e.ProfilAdi)
                .HasMaxLength(150)
                .HasColumnName("profil_adi");
            entity.Property(e => e.ProfilFotografi)
                .HasMaxLength(500)
                .HasColumnName("profil_fotografi");
            entity.Property(e => e.Slug)
                .HasMaxLength(200)
                .HasColumnName("slug");
            entity.Property(e => e.SosyalMedya).HasColumnName("sosyal_medya");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
