using System;
using System.Threading.Tasks;
using KidsGames.Api.Data;
using KidsGames.Api.DTOs;
using KidsGames.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KidsGames.Api.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class SessionsController : ControllerBase
    {
        private readonly AppDbContext _db;
        public SessionsController(AppDbContext db) => _db = db;

        // POST /sessions – the child starts a game
        [HttpPost]
        public async Task<ActionResult<SessionDto>> Start(StartSessionDto dto)
        {
            if (!await _db.Children.AnyAsync(c => c.Id == dto.ChildId))
                return BadRequest("Unknown child.");

            var session = new GameSession
            {
                ChildId = dto.ChildId,
                GameType = dto.GameType,
                Language = dto.Language,
                StartedAt = DateTime.UtcNow
            };
            _db.GameSessions.Add(session);
            await _db.SaveChangesAsync();

            return ToDto(session);
        }

        // POST /sessions/{id}/attempts – record an attempt, give a star on correct answer
        [HttpPost("{id}/attempts")]
        public async Task<ActionResult<AttemptResultDto>> AddAttempt(int id, AttemptDto dto)
        {
            var session = await _db.GameSessions
                .Include(s => s.Child)
                .FirstOrDefaultAsync(s => s.Id == id);

            if (session == null) return NotFound();
            if (session.EndedAt != null) return BadRequest("Session already finished.");
            if (!await _db.Words.AnyAsync(w => w.Id == dto.WordId)) return BadRequest("Unknown word.");

            _db.Attempts.Add(new Attempt
            {
                GameSessionId = id,
                WordId = dto.WordId,
                IsCorrect = dto.IsCorrect,
                SpokenText = dto.SpokenText,
                CreatedAt = DateTime.UtcNow
            });

            if (dto.IsCorrect)
            {
                session.Score++;
                session.Child!.TotalStars++;
            }

            await _db.SaveChangesAsync();
            return new AttemptResultDto(session.Score, session.Child!.TotalStars);
        }

        // POST /sessions/{id}/finish – close a session and update progress
        [HttpPost("{id}/finish")]
        public async Task<ActionResult<SessionDto>> Finish(int id)
        {
            var session = await _db.GameSessions.FindAsync(id);
            if (session == null) return NotFound();

            session.EndedAt ??= DateTime.UtcNow;

            if (session.LevelId != null)
            {
                var level = await _db.Levels.FindAsync(session.LevelId);
                var progress = await _db.ChildProgresses.FirstOrDefaultAsync(p =>
                    p.ChildId == session.ChildId && p.LevelId == session.LevelId);

                if (progress == null)
                {
                    progress = new ChildProgress { ChildId = session.ChildId, LevelId = session.LevelId.Value };
                    _db.ChildProgresses.Add(progress);
                }

                progress.BestScore = Math.Max(progress.BestScore, session.Score);
                progress.Stars = Math.Max(progress.Stars, StarsFor(session.Score, level!));
                if (session.Score >= level!.PassScore && !progress.IsCompleted)
                {
                    progress.IsCompleted = true;
                    progress.CompletedAt = DateTime.UtcNow;
                }
            }

            await _db.SaveChangesAsync();
            return ToDto(session);
        }

        private static int StarsFor(int score, Level l) =>
            score >= l.WordCount ? 3 : score > l.PassScore ? 2 : score >= l.PassScore ? 1 : 0;

        private static SessionDto ToDto(GameSession s) =>
            new SessionDto(s.Id, s.ChildId, s.GameType, s.Language, s.StartedAt, s.EndedAt, s.Score);
    }
}
