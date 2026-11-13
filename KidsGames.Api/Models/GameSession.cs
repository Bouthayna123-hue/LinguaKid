namespace KidsGames.Api.Models;

public class GameSession
{
    public int Id { get; set; }
    public int ChildId { get; set; }
    public Child? Child { get; set; }
    public GameType GameType { get; set; }
    public int? LevelId { get; set; }
    public Level? Level { get; set; }
    public string Language { get; set; } = "fr";   // "fr" or "en"
    public DateTime StartedAt { get; set; }
    public DateTime? EndedAt { get; set; }         // null while the session is running
    public int Score { get; set; }
    public List<Attempt> Attempts { get; set; } = new();
}