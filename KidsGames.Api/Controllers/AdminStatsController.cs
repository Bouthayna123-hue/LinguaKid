using KidsGames.Api.Data;
using KidsGames.Api.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KidsGames.Api.Controllers;

[ApiController]
[Authorize(Roles = "Admin")]
[Route("admin/stats")]
public class AdminStatsController : ControllerBase
{
    private readonly AppDbContext _db;
    public AdminStatsController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<AdminOverviewStatsDto>> Get()
    {
        var childCount = await _db.Children.CountAsync();
        var totalAttempts = await _db.Attempts.CountAsync();
        var correct = await _db.Attempts.CountAsync(a => a.IsCorrect);
        // There are only three supported grades. Count them with simple
        // predicates instead of projecting a DTO inside GroupBy; the current
        // MySQL EF provider cannot translate that DTO projection reliably.
        var gradeCounts = new List<GradePopulationDto>();
        for (var grade = 1; grade <= 3; grade++)
        {
            var count = await _db.Children.CountAsync(child => child.GradeLevel == grade);
            if (count > 0) gradeCounts.Add(new GradePopulationDto(grade, count));
        }
        gradeCounts = gradeCounts.OrderByDescending(g => g.ChildCount).ThenBy(g => g.GradeLevel).ToList();

        var groupedAttempts = await _db.Attempts.GroupBy(a => a.WordId)
            .Select(g => new { WordId = g.Key, Attempts = g.Count(), Correct = g.Count(a => a.IsCorrect) })
            .ToListAsync();
        var attemptedWordIds = groupedAttempts.Select(a => a.WordId).ToArray();
        var words = await _db.Words.Where(w => attemptedWordIds.Contains(w.Id))
            .Select(w => new { w.Id, w.TextEn, w.TextFr }).ToListAsync();
        var ranked = (from attempt in groupedAttempts
                      join word in words on attempt.WordId equals word.Id
                      select new TopQuestionStatDto(word.TextEn, word.TextFr, attempt.Correct, attempt.Attempts,
                          attempt.Attempts == 0 ? 0 : Math.Round(100.0 * attempt.Correct / attempt.Attempts, 1)))
            .OrderByDescending(x => x.SuccessRate).ThenByDescending(x => x.Correct).Take(5).ToList();

        return new AdminOverviewStatsDto(childCount, totalAttempts,
            totalAttempts == 0 ? 0 : Math.Round(100.0 * correct / totalAttempts, 1),
            gradeCounts.FirstOrDefault()?.GradeLevel ?? null,
            gradeCounts.FirstOrDefault()?.ChildCount ?? 0,
            gradeCounts,
            ranked.FirstOrDefault(), ranked);
    }
}
