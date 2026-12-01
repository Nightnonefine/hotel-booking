using System.ComponentModel.DataAnnotations;

namespace HotelBooking.Api.Models;

public class User
{
    public int Id { get; set; }

    // Luôn lưu dạng chữ thường, đã trim — có unique index nên một email chỉ đăng ký được một lần.
    [Required, MaxLength(256)]
    public string Email { get; set; } = string.Empty;

    // Không bao giờ lưu mật khẩu gốc: chỉ lưu chuỗi băm (PBKDF2 + salt) do PasswordHasher tạo.
    [Required, MaxLength(512)]
    public string PasswordHash { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? LastLoginAt { get; set; }
}
