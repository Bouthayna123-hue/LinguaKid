using KidsGames.Api.Data;
using KidsGames.Api.DTOs;
using KidsGames.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KidsGames.Api.Controllers;

[ApiController]
[Route("[controller]")]
public class ChildrenController : ControllerBase
{
    private readonly AppDbContext _db;
    public ChildrenController(AppDbContext db) => _db = db;

    // Temporary until login exists: every child belongs to the demo parent (Id = 1)
    private const int TempParentId = 1;

    // GET /children
    [HttpGet]
    public async Task<List<ChildDto>> GetAll() =>
        await _db.Children
            .Where(c => c.ParentId == TempParentId)
            .Select(c => new ChildDto(c.Id, c.Name, c.Avatar, c.GradeLevel, c.TotalStars))
            .ToListAsync();

    // GET /children/5
    [HttpGet("{id}")]
    public async Task<ActionResult<ChildDto>> GetOne(int id)
    {
        var c = await _db.Children.FindAsync(id);
        if (c == null) return NotFound();
        return new ChildDto(c.Id, c.Name, c.Avatar, c.GradeLevel, c.TotalStars);
    }

    // POST /children
    [HttpPost]
    public async Task<ActionResult<ChildDto>> Create(CreateChildDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Name)) return BadRequest("Name is required.");
        if (dto.GradeLevel < 1 || dto.GradeLevel > 3) return BadRequest("GradeLevel must be 1 to 3.");

        var child = new Child
        {
            ParentId = TempParentId,
            Name = dto.Name,
            Avatar = dto.Avatar,
            GradeLevel = dto.GradeLevel
        };
        _db.Children.Add(child);
        await _db.SaveChangesAsync();

        return new ChildDto(child.Id, child.Name, child.Avatar, child.GradeLevel, child.TotalStars);
    }

    // GET /children/5/stats  -> parent dashboard
    [HttpGet("{id}/stats")]
    public async Task<ActionResult<ChildStatsDto>> Stats(int id)
    {
        var child = await _db.Children.FindAsync(id);
        if (child == null) return NotFound();

        var attempts = _db.Attempts.Where(a => a.GameSession!.ChildId == id);

        var totalAttempts = await attempts.CountAsync();
        var correct = await attempts.CountAsync(a => a.IsCorrect);
        var sessions = await _db.GameSessions.CountAsync(s => s.ChildId == id);

        // "learned" = a word answered correctly at least 3 times
        var wordsLearned = await attempts
            .Where(a => a.IsCorrect)
            .GroupBy(a => a.WordId)
            .Where(g => g.Count() >= 3)
            .Select(g => g.Key)
            .CountAsync();

        var byGameRaw = await attempts
            .GroupBy(a => a.GameSession!.GameType)
            .Select(g => new { GameType = g.Key, Attempts = g.Count(), Correct = g.Count(a => a.IsCorrect) })
            .ToListAsync();

        var since = DateTime.UtcNow.Date.AddDays(-6);
        var activityRaw = await attempts
            .Where(a => a.CreatedAt >= since)
            .GroupBy(a => a.CreatedAt.Date)
            .Select(g => new { Day = g.Key, Count = g.Count() })
            .OrderBy(x => x.Day)
            .ToListAsync();

        return new ChildStatsDto(
            child.Id, child.Name, child.TotalStars, sessions, totalAttempts,
            Rate(correct, totalAttempts), wordsLearned,
            byGameRaw.Select(x => new GameStatDto(x.GameType, x.Attempts, Rate(x.Correct, x.Attempts))).ToList(),
            activityRaw.Select(x => new DayActivityDto(DateOnly.FromDateTime(x.Day), x.Count)).ToList());
    }

    private static double Rate(int correct, int total) =>
        total == 0 ? 0 : Math.Round(100.0 * correct / total, 1);
}