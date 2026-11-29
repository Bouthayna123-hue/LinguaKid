using KidsGames.Api.Data;
using KidsGames.Api.DTOs;
using KidsGames.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KidsGames.Api.Controllers;

[ApiController]
[Authorize(Roles = "Admin")]
[Route("[controller]")]
public class WordsController : ControllerBase
{
    private readonly AppDbContext _db;
    public WordsController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<List<WordDto>> GetAll(int? categoryId = null) =>
        await _db.Words
            .Where(w => categoryId == null || w.CategoryId == categoryId)
            .OrderBy(w => w.CategoryId).ThenBy(w => w.Id)
            .Select(w => new WordDto(w.Id, w.TextFr, w.TextEn, w.ImageUrl, w.CategoryId, w.Difficulty))
            .ToListAsync();

    [HttpPost]
    public async Task<ActionResult<WordDto>> Create(SaveWordDto dto)
    {
        var error = await Validate(dto);
        if (error != null) return BadRequest(error);
        var word = new Word
        {
            CategoryId = dto.CategoryId,
            TextFr = dto.TextFr.Trim(),
            TextEn = dto.TextEn.Trim(),
            ImageUrl = dto.ImageUrl.Trim(),
            Difficulty = dto.Difficulty
        };
        _db.Words.Add(word);
        await _db.SaveChangesAsync();
        return Created($"/words/{word.Id}", new WordDto(word.Id, word.TextFr, word.TextEn, word.ImageUrl, word.CategoryId, word.Difficulty));
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<WordDto>> Update(int id, SaveWordDto dto)
    {
        var word = await _db.Words.FindAsync(id);
        if (word == null) return NotFound();
        var error = await Validate(dto);
        if (error != null) return BadRequest(error);
        if (word.CategoryId != dto.CategoryId && await _db.LevelWords.AnyAsync(x => x.WordId == id))
            return Conflict("A word already assigned to a level cannot be moved to another category.");
        word.CategoryId = dto.CategoryId;
        word.TextFr = dto.TextFr.Trim();
        word.TextEn = dto.TextEn.Trim();
        word.ImageUrl = dto.ImageUrl.Trim();
        word.Difficulty = dto.Difficulty;
        await _db.SaveChangesAsync();
        return new WordDto(word.Id, word.TextFr, word.TextEn, word.ImageUrl, word.CategoryId, word.Difficulty);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var word = await _db.Words.FindAsync(id);
        if (word == null) return NotFound();
        if (await _db.LevelWords.AnyAsync(x => x.WordId == id) || await _db.Attempts.AnyAsync(x => x.WordId == id))
            return Conflict("A word used by a level or a recorded answer cannot be removed.");
        _db.Words.Remove(word);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    private async Task<string?> Validate(SaveWordDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.TextFr)) return "French text is required.";
        if (string.IsNullOrWhiteSpace(dto.TextEn)) return "English text is required.";
        if (dto.Difficulty < 1 || dto.Difficulty > 5) return "Difficulty must be from 1 to 5.";
        if (dto.CategoryId is int categoryId && !await _db.Categories.AnyAsync(c => c.Id == categoryId))
            return "Unknown category.";
        return null;
    }
}
