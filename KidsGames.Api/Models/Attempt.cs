namespace KidsGames.Api.Models;

public class Attempt
{
    public int Id { get; set; }
    public int GameSessionId { get; set; }
    public GameSession? GameSession { get; set; }
    public int WordId { get; set; }
    public Word? Word { get; set; }
    public bool IsCorrect { get; set; }
    public string? SpokenText { get; set; }        // used by the "Say it" game
    public DateTime CreatedAt { get; set; }
}