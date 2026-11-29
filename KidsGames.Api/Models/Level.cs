namespace KidsGames.Api.Models;

public class Level
{
    public int Id { get; set; }
    public int Order { get; set; }              // position in the path (1, 2, 3...)
    public int GradeLevel { get; set; } = 1;
    public string Title { get; set; } = "";     // "Animals 1"
    public int? CategoryId { get; set; }
    public Category? Category { get; set; }
    public GameType GameType { get; set; }      // the game played in this level
    public int WordCount { get; set; } = 5;     // how many words per play
    public int PassScore { get; set; } = 4;     // correct answers needed to pass
    public List<LevelWord> Words { get; set; } = new();
}
