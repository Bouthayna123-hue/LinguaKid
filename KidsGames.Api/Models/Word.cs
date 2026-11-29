namespace KidsGames.Api.Models;

public class Word
{
    public int Id { get; set; }
    public int? CategoryId { get; set; }
    public Category? Category { get; set; }
    public string ImageUrl { get; set; } = "";
    public string TextFr { get; set; } = "";
    public string TextEn { get; set; } = "";
    public int Difficulty { get; set; } = 1;
}
