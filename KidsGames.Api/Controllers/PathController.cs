using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using KidsGames.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KidsGames.Api.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class PathController : ControllerBase
    {
        private readonly AppDbContext _db;
        public PathController(AppDbContext db) => _db = db;

        // GET /path/{childId} – the whole path for a child, with locked/unlocked state
        [HttpGet("{childId}")]
        public async Task<IActionResult> GetPath(int childId)
        {
            var levels = await _db.Levels.OrderBy(l => l.Order).ToListAsync();
            var progress = await _db.ChildProgresses
                .Where(p => p.ChildId == childId)
                .ToDictionaryAsync(p => p.LevelId);

            var result = new List<object>();
            bool previousDone = true; // first level is always open
            foreach (var l in levels)
            {
                progress.TryGetValue(l.Id, out var p);
                var done = p?.IsCompleted ?? false;
                result.Add(new
                {
                    l.Id,
                    l.Order,
                    l.Title,
                    l.GameType,
                    Unlocked = previousDone,
                    Completed = done,
                    Stars = p?.Stars ?? 0
                });
                previousDone = done;
            }
            return Ok(result);
        }

        // GET /path/{childId}/current – "continue" button: first level not completed
        [HttpGet("{childId}/current")]
        public async Task<IActionResult> Current(int childId)
        {
            var doneIds = await _db.ChildProgresses
                .Where(p => p.ChildId == childId && p.IsCompleted)
                .Select(p => p.LevelId)
                .ToListAsync();

            var next = await _db.Levels
                .Where(l => !doneIds.Contains(l.Id))
                .OrderBy(l => l.Order)
                .FirstOrDefaultAsync();

            return next == null ? Ok(new { Finished = true }) : Ok(next);
        }
    }
}
