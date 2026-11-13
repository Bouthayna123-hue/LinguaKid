namespace KidsGames.Api.Models;

public class Child
{
    public int Id { get; set; }
    public int ParentId { get; set; }          // foreign key
    public Parent? Parent { get; set; }        // navigation property
    public string Name { get; set; } = "";
    public string Avatar { get; set; } = "";
    public int GradeLevel { get; set; }
    public int TotalStars { get; set; }
    public List<GameSession> Sessions { get; set; } = new();
    public List<ChildProgress> Progress { get; set; } = new();
}