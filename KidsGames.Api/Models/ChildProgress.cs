namespace KidsGames.Api.Models;

public class ChildProgress
{
    public int Id { get; set; }
    public int ChildId { get; set; }
    public Child? Child { get; set; }
    public int LevelId { get; set; }
    public Level? Level { get; set; }
    public bool IsCompleted { get; set; }
    public int BestScore { get; set; }
    public int Stars { get; set; }              // 1 to 3 stars for the level
    public DateTime? CompletedAt { get; set; }
}