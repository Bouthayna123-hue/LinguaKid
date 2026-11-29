using KidsGames.Api.Data;
using KidsGames.Api.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KidsGames.Api.Controllers;

[ApiController]
[Authorize(Roles = "Admin")]
[Route("[controller]")]
public class CategoriesController : ControllerBase
{
    private readonly AppDbContext _db;
    public CategoriesController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<List<CategoryDto>> Get() =>
        await _db.Categories.Select(c => new CategoryDto(c.Id, c.Name)).ToListAsync();

    [HttpGet("{id:int}")]
    public async Task<ActionResult<CategoryDto>> GetOne(int id)
    {
        var category = await _db.Categories.FindAsync(id);
        return category == null ? NotFound() : new CategoryDto(category.Id, category.Name);
    }

    [HttpPost]
    public async Task<ActionResult<CategoryDto>> Create(SaveCategoryDto dto)
    {
        var name = dto.Name?.Trim();
        if (string.IsNullOrWhiteSpace(name)) return BadRequest("Category name is required.");
        if (await _db.Categories.AnyAsync(c => c.Name == name)) return Conflict("That category already exists.");
        var category = new KidsGames.Api.Models.Category { Name = name };
        _db.Categories.Add(category);
        await _db.SaveChangesAsync();
        var dtoResult = new CategoryDto(category.Id, category.Name);
        return CreatedAtAction(nameof(GetOne), new { id = category.Id }, dtoResult);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<CategoryDto>> Update(int id, SaveCategoryDto dto)
    {
        var category = await _db.Categories.FindAsync(id);
        if (category == null) return NotFound();
        var name = dto.Name?.Trim();
        if (string.IsNullOrWhiteSpace(name)) return BadRequest("Category name is required.");
        if (await _db.Categories.AnyAsync(c => c.Id != id && c.Name == name)) return Conflict("That category already exists.");
        category.Name = name;
        await _db.SaveChangesAsync();
        return new CategoryDto(category.Id, category.Name);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var category = await _db.Categories.FindAsync(id);
        if (category == null) return NotFound();
        if (await _db.Words.AnyAsync(w => w.CategoryId == id) || await _db.Levels.AnyAsync(l => l.CategoryId == id))
            return Conflict("A category used by words or existing levels cannot be removed.");
        _db.Categories.Remove(category);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
