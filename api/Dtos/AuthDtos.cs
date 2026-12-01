using System.ComponentModel.DataAnnotations;
using HotelBooking.Api.Models;

namespace HotelBooking.Api.Dtos;

// [ApiController] tự kiểm tra các attribute bên dưới; sai là trả 400 kèm
// { errors: { "Email": ["..."], "Password": ["..."] } } trước khi vào action.
// Quy tắc giống hệt src/utils/validation.js ở frontend.

public class RegisterRequest
{
    [Required(ErrorMessage = "Vui lòng nhập email.")]
    [MaxLength(256, ErrorMessage = "Email tối đa 256 ký tự.")]
    [RegularExpression(@"^\s*[^@\s]+@[^@\s]+\.[^@\s]+\s*$", ErrorMessage = "Email không hợp lệ.")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Vui lòng nhập mật khẩu.")]
    [StringLength(64, MinimumLength = 8, ErrorMessage = "Mật khẩu phải từ 8 đến 64 ký tự.")]
    [RegularExpression(@"^(?=.*[A-Za-z])(?=.*\d).+$", ErrorMessage = "Mật khẩu phải có cả chữ và số.")]
    public string Password { get; set; } = string.Empty;
}

public class LoginRequest
{
    [Required(ErrorMessage = "Vui lòng nhập email.")]
    [MaxLength(256)]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Vui lòng nhập mật khẩu.")]
    [MaxLength(64)]
    public string Password { get; set; } = string.Empty;
}

// Thông tin trả về cho client — không bao giờ có PasswordHash.
public record UserResponse(int Id, string Email, DateTime CreatedAt, DateTime? LastLoginAt)
{
    public static UserResponse From(User user) =>
        new(user.Id, user.Email, user.CreatedAt, user.LastLoginAt);
}
