using KidsGames.Api.Data;
using KidsGames.Api.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KidsGames.Api.Controllers;

[ApiController]
[Authorize(Roles = "Admin")]
[Route("admin/parents")]
public class AdminParentsController : ControllerBase
{
    private readonly AppDbContext _db;
    public AdminParentsController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<List<AdminParentDto>>> Get()
    {
        var parents = await _db.Parents.AsNoTracking()
            .OrderBy(parent => parent.Name)
            .Select(parent => new AdminParentDto(parent.Id, parent.Name, parent.Email,
                parent.Children.OrderBy(child => child.Name)
                    .Select(child => new ChildDto(child.Id, child.Name, child.Avatar, child.GradeLevel, child.TotalStars))
                    .ToList()))
            .ToListAsync();

        return parents;
    }
}
