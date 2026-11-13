using KidsGames.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace KidsGames.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Parent> Parents => Set<Parent>();
    public DbSet<Child> Children => Set<Child>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Word> Words => Set<Word>();
    public DbSet<GameSession> GameSessions => Set<GameSession>();
    public DbSet<Attempt> Attempts => Set<Attempt>();
    public DbSet<Level> Levels => Set<Level>();
    public DbSet<ChildProgress> ChildProgresses => Set<ChildProgress>();
    public DbSet<LevelWord> LevelWords => Set<LevelWord>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<GameSession>().Property(s => s.GameType).HasConversion<string>();
        b.Entity<Parent>().HasIndex(p => p.Email).IsUnique();
        b.Entity<Parent>().Property(p => p.Email).HasMaxLength(255);
        b.Entity<LevelWord>().HasKey(x => new { x.LevelId, x.WordId });
        b.Entity<Level>().Property(l => l.GameType).HasConversion<string>();
        b.Entity<ChildProgress>().HasIndex(p => new { p.ChildId, p.LevelId }).IsUnique();
        // Seed data (becomes part of the migration)
        b.Entity<Parent>().HasData(
            new Parent { Id = 1, Name = "Demo Parent", Email = "demo@kidsgames.local", PasswordHash = "" });
        

        b.Entity<Category>().HasData(
            new Category { Id = 1, Name = "Animals" },
            new Category { Id = 2, Name = "Fruits" });

        b.Entity<Word>().HasData(
            new Word { Id = 1, CategoryId = 1, TextFr = "chat", TextEn = "cat", ImageUrl = "/img/cat.png" },
            new Word { Id = 2, CategoryId = 1, TextFr = "chien", TextEn = "dog", ImageUrl = "/img/dog.png" },
            new Word { Id = 3, CategoryId = 1, TextFr = "oiseau", TextEn = "bird", ImageUrl = "/img/bird.png" },
            new Word { Id = 4, CategoryId = 1, TextFr = "poisson", TextEn = "fish", ImageUrl = "/img/fish.png" },
            new Word { Id = 5, CategoryId = 1, TextFr = "lapin", TextEn = "rabbit", ImageUrl = "/img/rabbit.png" },
            new Word { Id = 6, CategoryId = 1, TextFr = "cheval", TextEn = "horse", ImageUrl = "/img/horse.png" },
            new Word { Id = 7, CategoryId = 2, TextFr = "pomme", TextEn = "apple", ImageUrl = "/img/apple.png" },
            new Word { Id = 8, CategoryId = 2, TextFr = "banane", TextEn = "banana", ImageUrl = "/img/banana.png" },
            new Word { Id = 9, CategoryId = 2, TextFr = "orange", TextEn = "orange", ImageUrl = "/img/orange.png" },
            new Word { Id = 10, CategoryId = 2, TextFr = "fraise", TextEn = "strawberry", ImageUrl = "/img/strawberry.png" },
            new Word { Id = 11, CategoryId = 2, TextFr = "raisin", TextEn = "grapes", ImageUrl = "/img/grapes.png" },
            new Word { Id = 12, CategoryId = 2, TextFr = "citron", TextEn = "lemon", ImageUrl = "/img/lemon.png" });
    }
   
}