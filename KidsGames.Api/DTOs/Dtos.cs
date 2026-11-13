using KidsGames.Api.Models;

namespace KidsGames.Api.DTOs;

// Words and categories
public record WordDto(int Id, string TextFr, string TextEn, string ImageUrl);
public record CreateWordDto(int CategoryId, string TextFr, string TextEn, string ImageUrl, int Difficulty = 1);
public record CategoryDto(int Id, string Name);

// Children
public record ChildDto(int Id, string Name, string Avatar, int GradeLevel, int TotalStars);
public record CreateChildDto(string Name, string Avatar, int GradeLevel);

// Sessions and attempts
public record StartSessionDto(int ChildId, GameType GameType, string Language);
public record SessionDto(int Id, int ChildId, GameType GameType, string Language,
                         DateTime StartedAt, DateTime? EndedAt, int Score);
public record AttemptDto(int WordId, bool IsCorrect, string? SpokenText);
public record AttemptResultDto(int SessionScore, int TotalStars);

// Parent dashboard
public record GameStatDto(GameType GameType, int Attempts, double SuccessRate);
public record DayActivityDto(DateOnly Day, int Attempts);
public record ChildStatsDto(int ChildId, string Name, int TotalStars, int SessionsPlayed,
                            int TotalAttempts, double SuccessRate, int WordsLearned,
                            List<GameStatDto> ByGame, List<DayActivityDto> Activity);