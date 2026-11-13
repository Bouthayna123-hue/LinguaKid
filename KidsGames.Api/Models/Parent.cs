namespace KidsGames.Api.Models;

public class Parent
{
    public int Id { get; set; }
    public string Email { get; set; } = "";
    public string PasswordHash { get; set; } = "";
    public string Name { get; set; } = "";
    public List<Child> Children { get; set; } = new();
}