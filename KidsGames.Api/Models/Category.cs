namespace KidsGames.Api.Models;

public class Category
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public List<Word> Words { get; set; } = new();
}