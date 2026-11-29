using KidsGames.Api.Models;

namespace KidsGames.Api.DTOs;

// Words and categories
public record WordDto(int Id, string TextFr, string TextEn, string ImageUrl, int? CategoryId = null, int Difficulty = 1);
public record CreateWordDto(int CategoryId, string TextFr, string TextEn, string ImageUrl, int Difficulty = 1);
public record CategoryDto(int Id, string Name);
public record SaveCategoryDto(string Name);
public record SaveWordDto(int? CategoryId, string TextFr, string TextEn, string ImageUrl, int Difficulty = 1);

// Children
public record ChildDto(int Id, string Name, string Avatar, int GradeLevel, int TotalStars);
public record CreateChildDto(string Name, string Avatar, int GradeLevel);
public record ParentDto(int Id, string Name, string Email);
public record AdminParentDto(int Id, string Name, string Email, List<ChildDto> Children);
public record AuthResponseDto(string Role, int? ParentId, string Name, string Email);
public record RegisterParentDto(string Name, string Email, string Password);
public record LoginDto(string Email, string Password);

// Sessions and attempts
public record StartSessionDto(
    int ChildId,
    GameType GameType,
    string Language,
    int? LevelId = null
);
public record SessionDto(int Id, int ChildId, GameType GameType, string Language,
                         DateTime StartedAt, DateTime? EndedAt, int Score);
public record AttemptDto(int WordId, bool IsCorrect, string? SpokenText);
public record AttemptResultDto(int SessionScore, int TotalStars);

public record PathLevelDto(
    int Id,
    int Order,
    string Title,
    GameType GameType,
    int WordCount,
    int PassScore,
    bool Unlocked,
    bool Completed,
    int Stars
);

public record LevelSummaryDto(
    int Id,
    int Order,
    int GradeLevel,
    string Title,
    GameType GameType,
    int WordCount,
    int PassScore
);

public record SaveLevelQuestionDto(string TextFr, string TextEn, string ImageUrl = "", int Difficulty = 1);
public record SaveLevelDto(
    string Title,
    int GradeLevel,
    GameType GameType,
    int PassScore,
    List<SaveLevelQuestionDto> Questions,
    int? Order = null
);

public record ReorderLevelDto(int Id, int Order);
// Parent dashboard
public record GameStatDto(GameType GameType, int Attempts, double SuccessRate);
public record DayActivityDto(DateOnly Day, int Attempts);
public record ChildStatsDto(int ChildId, string Name, int TotalStars, int SessionsPlayed,
                            int TotalAttempts, double SuccessRate, int WordsLearned,
                            List<GameStatDto> ByGame, List<DayActivityDto> Activity);
public record GradePopulationDto(int GradeLevel, int ChildCount);
public record TopQuestionStatDto(string TextEn, string TextFr, int Correct, int Attempts, double SuccessRate);
public record AdminOverviewStatsDto(int ChildCount, int TotalAttempts, double SuccessRate,
    int? MostPopulatedGrade, int ChildrenInMostPopulatedGrade, List<GradePopulationDto> ChildrenByGrade,
    TopQuestionStatDto? MostCorrectQuestion, List<TopQuestionStatDto> MostCorrectQuestions);
