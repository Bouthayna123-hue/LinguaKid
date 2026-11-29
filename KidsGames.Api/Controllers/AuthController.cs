using System.Security.Claims;
using KidsGames.Api.Data;
using KidsGames.Api.DTOs;
using KidsGames.Api.Models;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KidsGames.Api.Controllers;

[ApiController]
[Route("auth")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IConfiguration _configuration;
    private readonly PasswordHasher<Parent> _hasher = new();

    public AuthController(AppDbContext db, IConfiguration configuration)
    {
        _db = db;
        _configuration = configuration;
    }

    [HttpPost("register")]
    public async Task<ActionResult<AuthResponseDto>> Register(RegisterParentDto dto)
    {
        var name = dto.Name?.Trim();
        var email = dto.Email?.Trim().ToLowerInvariant();
        if (string.IsNullOrWhiteSpace(name)) return BadRequest("Your name is required.");
        if (string.IsNullOrWhiteSpace(email) || !email.Contains('@')) return BadRequest("A valid email is required.");
        if (dto.Password is null || dto.Password.Length < 8) return BadRequest("Password must be at least 8 characters.");
        if (await _db.Parents.AnyAsync(p => p.Email == email)) return Conflict("An account already uses this email.");

        var parent = new Parent { Name = name, Email = email };
        parent.PasswordHash = _hasher.HashPassword(parent, dto.Password);
        _db.Parents.Add(parent);
        await _db.SaveChangesAsync();
        await SignIn(parent.Id, parent.Name, parent.Email, "Parent");
        return new AuthResponseDto("Parent", parent.Id, parent.Name, parent.Email);
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponseDto>> Login(LoginDto dto)
    {
        var email = dto.Email?.Trim().ToLowerInvariant();
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(dto.Password))
            return BadRequest("Email and password are required.");

        var adminEmail = _configuration["Auth:AdminEmail"]?.Trim().ToLowerInvariant();
        var adminPassword = _configuration["Auth:AdminPassword"];
        if (email == adminEmail && !string.IsNullOrEmpty(adminPassword)
            && string.Equals(dto.Password, adminPassword, StringComparison.Ordinal))
        {
            await SignIn(0, "Administrator", email, "Admin");
            return new AuthResponseDto("Admin", null, "Administrator", email);
        }

        var parent = await _db.Parents.SingleOrDefaultAsync(p => p.Email == email);
        if (parent == null || string.IsNullOrWhiteSpace(parent.PasswordHash)) return Unauthorized("Email or password is incorrect.");
        var verification = _hasher.VerifyHashedPassword(parent, parent.PasswordHash, dto.Password);
        if (verification == PasswordVerificationResult.Failed) return Unauthorized("Email or password is incorrect.");
        if (verification == PasswordVerificationResult.SuccessRehashNeeded)
            parent.PasswordHash = _hasher.HashPassword(parent, dto.Password);

        await SignIn(parent.Id, parent.Name, parent.Email, "Parent");
        return new AuthResponseDto("Parent", parent.Id, parent.Name, parent.Email);
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        return NoContent();
    }

    private async Task SignIn(int id, string name, string email, string role)
    {
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, id.ToString()),
            new Claim(ClaimTypes.Name, name),
            new Claim(ClaimTypes.Email, email),
            new Claim(ClaimTypes.Role, role)
        };
        var identity = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
        await HttpContext.SignInAsync(CookieAuthenticationDefaults.AuthenticationScheme, new ClaimsPrincipal(identity));
    }
}
