using System.Security.Claims;
using KidsGames.Api.Data;
using KidsGames.Api.DTOs;
using KidsGames.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KidsGames.Api.Controllers;

[ApiController]
[Authorize(Roles = "Parent")]
[Route("[controller]")]
public class ChildrenController : ControllerBase
{
    private readonly AppDbContext _db;
    public ChildrenController(AppDbContext db) => _db = db;
    private int ParentId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<List<ChildDto>> GetAll() => await _db.Children
        .Where(c => c.ParentId == ParentId)
        .OrderBy(c => c.Id)
        .Select(c => new ChildDto(c.Id, c.Name, c.Avatar, c.GradeLevel, c.TotalStars))
        .ToListAsync();

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ChildDto>> GetOne(int id)
    {
        var child = await _db.Children.FirstOrDefaultAsync(c => c.Id == id && c.ParentId == ParentId);
        return child == null ? NotFound() : new ChildDto(child.Id, child.Name, child.Avatar, child.GradeLevel, child.TotalStars);
    }

    [HttpPost]
    public async Task<ActionResult<ChildDto>> Create(CreateChildDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Name)) return BadRequest("Name is required.");
        if (dto.GradeLevel < 1 || dto.GradeLevel > 3) return BadRequest("Grade level must be 1 to 3.");
        var child = new Child { ParentId = ParentId, Name = dto.Name.Trim(), Avatar = dto.Avatar?.Trim() ?? "🧒", GradeLevel = dto.GradeLevel };
        _db.Children.Add(child);
        await _db.SaveChangesAsync();
        var dtoResult = new ChildDto(child.Id, child.Name, child.Avatar, child.GradeLevel, child.TotalStars);
        return CreatedAtAction(nameof(GetOne), new { id = child.Id }, dtoResult);
    }

    [HttpGet("{id:int}/stats")]
    public async Task<ActionResult<ChildStatsDto>> Stats(int id)
    {
        var child = await _db.Children.FirstOrDefaultAsync(c => c.Id == id && c.ParentId == ParentId);
        if (child == null) return NotFound();
        var attempts = _db.Attempts.Where(a => a.GameSession!.ChildId == id);
        var totalAttempts = await attempts.CountAsync();
        var correct = await attempts.CountAsync(a => a.IsCorrect);
        var sessions = await _db.GameSessions.CountAsync(s => s.ChildId == id);
        // A word is learned as soon as the child answers it correctly once.
        // Attempts are already scoped to this child's sessions above.
        var wordsLearned = await attempts.Where(a => a.IsCorrect).Select(a => a.WordId)
            .Distinct().CountAsync();
        var byGame = await attempts.GroupBy(a => a.GameSession!.GameType)
            .Select(g => new { GameType = g.Key, Attempts = g.Count(), Correct = g.Count(a => a.IsCorrect) })
            .ToListAsync();
        var since = DateTime.UtcNow.Date.AddDays(-6);
        var activity = await attempts.Where(a => a.CreatedAt >= since).GroupBy(a => a.CreatedAt.Date)
            .Select(g => new { Day = g.Key, Count = g.Count() }).OrderBy(x => x.Day).ToListAsync();
        return new ChildStatsDto(child.Id, child.Name, child.TotalStars, sessions, totalAttempts,
            Rate(correct, totalAttempts), wordsLearned,
            byGame.Select(x => new GameStatDto(x.GameType, x.Attempts, Rate(x.Correct, x.Attempts))).ToList(),
            activity.Select(x => new DayActivityDto(DateOnly.FromDateTime(x.Day), x.Count)).ToList());
    }

    private static double Rate(int correct, int total) => total == 0 ? 0 : Math.Round(100.0 * correct / total, 1);
}
