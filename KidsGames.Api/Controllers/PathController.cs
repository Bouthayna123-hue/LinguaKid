using KidsGames.Api.Data;
using KidsGames.Api.DTOs;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KidsGames.Api.Controllers;

[ApiController]
[Authorize(Roles = "Parent")]
[Route("[controller]")]
public class PathController : ControllerBase
{
    private readonly AppDbContext _db;
    public PathController(AppDbContext db) => _db = db;

    // GET /path/{childId} – ordered path. Unlock rules live here, not in the map.
    [HttpGet("{childId}")]
    public async Task<ActionResult<List<PathLevelDto>>> GetPath(int childId)
    {
        var parentId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        if (!await _db.Children.AnyAsync(c => c.Id == childId && c.ParentId == parentId))
            return NotFound("Child not found.");

        var childGrade = await _db.Children.Where(c => c.Id == childId).Select(c => c.GradeLevel).SingleAsync();
        var levels = await _db.Levels
            .Where(l => l.GradeLevel == childGrade)
            .OrderBy(l => l.Order)
            .ThenBy(l => l.Id)
            .ToListAsync();

        var progress = await _db.ChildProgresses
            .Where(p => p.ChildId == childId)
            .ToDictionaryAsync(p => p.LevelId);

        var result = new List<PathLevelDto>();
        var previousDone = true;
        foreach (var level in levels)
        {
            progress.TryGetValue(level.Id, out var row);
            var done = row?.IsCompleted ?? false;
            result.Add(new PathLevelDto(
                level.Id,
                level.Order,
                level.Title,
                level.GameType,
                level.WordCount,
                level.PassScore,
                previousDone,
                done,
                row?.Stars ?? 0));
            previousDone = done;
        }

        return result;
    }

    // GET /path/{childId}/current – first level the child has not finished
    [HttpGet("{childId}/current")]
    public async Task<IActionResult> Current(int childId)
    {
        var parentId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        if (!await _db.Children.AnyAsync(c => c.Id == childId && c.ParentId == parentId))
            return NotFound("Child not found.");

        var childGrade = await _db.Children.Where(c => c.Id == childId).Select(c => c.GradeLevel).SingleAsync();
        var doneIds = await _db.ChildProgresses
            .Where(p => p.ChildId == childId && p.IsCompleted)
            .Select(p => p.LevelId)
            .ToListAsync();

        var next = await _db.Levels
            .Where(l => l.GradeLevel == childGrade && !doneIds.Contains(l.Id))
            .OrderBy(l => l.Order)
            .FirstOrDefaultAsync();

        if (next == null) return Ok(new { finished = true });

        return Ok(new
        {
            finished = false,
            id = next.Id,
            order = next.Order,
            title = next.Title,
            gameType = next.GameType.ToString(),
            wordCount = next.WordCount,
            passScore = next.PassScore
        });
    }
}
