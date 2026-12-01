using HotelBooking.Api.Data;
using HotelBooking.Api.Dtos;
using HotelBooking.Api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HotelBooking.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private const string InvalidLogin = "Email hoặc mật khẩu không đúng.";

    private readonly AppDbContext _db;
    private readonly IPasswordHasher<User> _hasher;

    public AuthController(AppDbContext db, IPasswordHasher<User> hasher)
    {
        _db = db;
        _hasher = hasher;
    }

    private static string Normalize(string email) => email.Trim().ToLowerInvariant();

    // POST /api/auth/register  { email, password }
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest input)
    {
        var email = Normalize(input.Email);

        if (await _db.Users.AnyAsync(u => u.Email == email))
            return Conflict(new { message = "Email này đã được đăng ký." });

        var user = new User { Email = email };
        user.PasswordHash = _hasher.HashPassword(user, input.Password);

        _db.Users.Add(user);
        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            // Hai request đăng ký cùng email cùng lúc: unique index chặn bản ghi thứ hai.
            return Conflict(new { message = "Email này đã được đăng ký." });
        }

        return StatusCode(StatusCodes.Status201Created, UserResponse.From(user));
    }

    // POST /api/auth/login  { email, password }
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest input)
    {
        var email = Normalize(input.Email);
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email);

        // Sai email hay sai mật khẩu đều trả cùng một thông báo để không lộ email nào đã tồn tại.
        if (user is null)
            return Unauthorized(new { message = InvalidLogin });

        var result = _hasher.VerifyHashedPassword(user, user.PasswordHash, input.Password);
        if (result == PasswordVerificationResult.Failed)
            return Unauthorized(new { message = InvalidLogin });

        if (result == PasswordVerificationResult.SuccessRehashNeeded)
            user.PasswordHash = _hasher.HashPassword(user, input.Password);

        user.LastLoginAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return Ok(UserResponse.From(user));
    }
}
