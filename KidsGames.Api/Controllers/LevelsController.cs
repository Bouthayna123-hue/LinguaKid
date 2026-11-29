using KidsGames.Api.Data;
using KidsGames.Api.DTOs;
using KidsGames.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KidsGames.Api.Controllers;

[ApiController]
[Route("[controller]")]
public class LevelsController : ControllerBase
{
    private readonly AppDbContext _db;
    public LevelsController(AppDbContext db) => _db = db;

    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<List<LevelSummaryDto>> GetAll(int? gradeLevel = null) => await _db.Levels
        .Where(l => gradeLevel == null || l.GradeLevel == gradeLevel)
        .OrderBy(l => l.GradeLevel).ThenBy(l => l.Order).ThenBy(l => l.Id)
        .Select(l => new LevelSummaryDto(l.Id, l.Order, l.GradeLevel, l.Title, l.GameType, l.WordCount, l.PassScore))
        .ToListAsync();

    [HttpGet("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<LevelSummaryDto>> GetOne(int id)
    {
        var dto = await _db.Levels.Where(l => l.Id == id)
            .Select(l => new LevelSummaryDto(l.Id, l.Order, l.GradeLevel, l.Title, l.GameType, l.WordCount, l.PassScore))
            .FirstOrDefaultAsync();
        return dto == null ? NotFound() : dto;
    }

    [HttpGet("{id:int}/words")]
    [Authorize(Roles = "Parent,Admin")]
    public async Task<ActionResult<List<WordDto>>> Questions(int id)
    {
        if (!await _db.Levels.AnyAsync(l => l.Id == id)) return NotFound();
        return await _db.LevelWords.Where(x => x.LevelId == id).OrderBy(x => x.WordId)
            .Select(x => new WordDto(x.Word!.Id, x.Word.TextFr, x.Word.TextEn, x.Word.ImageUrl, x.Word.CategoryId))
            .ToListAsync();
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<LevelSummaryDto>> Create(SaveLevelDto dto)
    {
        var error = Validate(dto);
        if (error != null) return BadRequest(error);
        var level = new Level
        {
            Order = dto.Order ?? ((await _db.Levels.Where(l => l.GradeLevel == dto.GradeLevel).MaxAsync(l => (int?)l.Order)) ?? 0) + 1,
            GradeLevel = dto.GradeLevel,
            Title = dto.Title.Trim(),
            GameType = dto.GameType,
            WordCount = dto.Questions.Count,
            PassScore = dto.PassScore
        };
        _db.Levels.Add(level);
        await _db.SaveChangesAsync();
        await SaveQuestions(level, dto.Questions);
        return await GetOne(level.Id);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<LevelSummaryDto>> Update(int id, SaveLevelDto dto)
    {
        var level = await _db.Levels.Include(l => l.Words).FirstOrDefaultAsync(l => l.Id == id);
        if (level == null) return NotFound();
        var error = Validate(dto);
        if (error != null) return BadRequest(error);

        var oldWordIds = level.Words.Select(link => link.WordId).ToList();
        var oldGradeLevel = level.GradeLevel;
        _db.LevelWords.RemoveRange(level.Words);
        level.Title = dto.Title.Trim();
        level.GradeLevel = dto.GradeLevel;
        level.GameType = dto.GameType;
        level.WordCount = dto.Questions.Count;
        level.PassScore = dto.PassScore;
        if (dto.Order.HasValue) level.Order = dto.Order.Value;
        else if (oldGradeLevel != dto.GradeLevel)
            level.Order = ((await _db.Levels.Where(l => l.GradeLevel == dto.GradeLevel && l.Id != id)
                .MaxAsync(l => (int?)l.Order)) ?? 0) + 1;
        await _db.SaveChangesAsync();
        await SaveQuestions(level, dto.Questions);

        var orphanIds = await _db.Words.Where(w => oldWordIds.Contains(w.Id)
                && !_db.LevelWords.Any(link => link.WordId == w.Id)
                && !_db.Attempts.Any(attempt => attempt.WordId == w.Id))
            .Select(w => w.Id).ToListAsync();
        if (orphanIds.Count > 0)
        {
            var orphanWords = await _db.Words.Where(w => orphanIds.Contains(w.Id)).ToListAsync();
            _db.Words.RemoveRange(orphanWords);
            await _db.SaveChangesAsync();
        }
        return await GetOne(level.Id);
    }

    [HttpPut("reorder")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<List<LevelSummaryDto>>> Reorder(int gradeLevel, List<ReorderLevelDto> items)
    {
        if (gradeLevel < 1 || gradeLevel > 3) return BadRequest("Grade level must be from 1 to 3.");
        if (items.Count == 0) return BadRequest("Send the levels in their new order.");
        if (items.Select(x => x.Id).Distinct().Count() != items.Count) return BadRequest("A level can appear only once.");
        var levels = await _db.Levels.Where(l => l.GradeLevel == gradeLevel).ToListAsync();
        var byId = levels.ToDictionary(l => l.Id);
        if (items.Count != levels.Count || items.Any(item => !byId.ContainsKey(item.Id)))
            return BadRequest("The order must contain every level exactly once.");
        foreach (var item in items) byId[item.Id].Order = item.Order;
        await _db.SaveChangesAsync();
        return await GetAll(gradeLevel);
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var level = await _db.Levels.Include(l => l.Words).FirstOrDefaultAsync(l => l.Id == id);
        if (level == null) return NotFound();
        var wordIds = level.Words.Select(link => link.WordId).ToList();
        foreach (var session in await _db.GameSessions.Where(s => s.LevelId == id).ToListAsync()) session.LevelId = null;
        _db.LevelWords.RemoveRange(level.Words);
        _db.Levels.Remove(level);
        await _db.SaveChangesAsync();
        var orphanIds = await _db.Words.Where(w => wordIds.Contains(w.Id)
                && !_db.LevelWords.Any(link => link.WordId == w.Id)
                && !_db.Attempts.Any(attempt => attempt.WordId == w.Id))
            .Select(w => w.Id).ToListAsync();
        if (orphanIds.Count > 0) _db.Words.RemoveRange(await _db.Words.Where(w => orphanIds.Contains(w.Id)).ToListAsync());
        await _db.SaveChangesAsync();
        return NoContent();
    }

    private static string? Validate(SaveLevelDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Title)) return "Title is required.";
        if (dto.GradeLevel < 1 || dto.GradeLevel > 3) return "Grade level must be from 1 to 3.";
        if (!Enum.IsDefined(dto.GameType)) return "Unknown game type.";
        if (dto.Questions == null || dto.Questions.Count == 0) return "Add at least one question to this level.";
        if (dto.PassScore < 1 || dto.PassScore > dto.Questions.Count) return "Pass score must be between 1 and the question count.";
        if (dto.Questions.Any(q => string.IsNullOrWhiteSpace(q.TextFr) || string.IsNullOrWhiteSpace(q.TextEn)))
            return "Each question needs French and English text.";
        return null;
    }

    private async Task SaveQuestions(Level level, IEnumerable<SaveLevelQuestionDto> questions)
    {
        foreach (var question in questions)
        {
            var word = new Word
            {
                CategoryId = null,
                TextFr = question.TextFr.Trim(),
                TextEn = question.TextEn.Trim(),
                ImageUrl = question.ImageUrl?.Trim() ?? "",
                Difficulty = Math.Clamp(question.Difficulty, 1, 5)
            };
            _db.Words.Add(word);
            await _db.SaveChangesAsync();
            _db.LevelWords.Add(new LevelWord { LevelId = level.Id, WordId = word.Id });
        }
        await _db.SaveChangesAsync();
    }
}
