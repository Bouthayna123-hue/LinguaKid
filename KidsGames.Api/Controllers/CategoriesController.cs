using KidsGames.Api.Data;
using KidsGames.Api.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KidsGames.Api.Controllers;

[ApiController]
[Route("[controller]")]
public class CategoriesController : ControllerBase
{
    private readonly AppDbContext _db;
    public CategoriesController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<List<CategoryDto>> Get() =>
        await _db.Categories.Select(c => new CategoryDto(c.Id, c.Name)).ToListAsync();
}