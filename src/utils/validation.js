// Quy tắc validate dùng chung cho form đăng ký / đăng nhập.
// Backend kiểm tra lại đúng các quy tắc này (api/Dtos/AuthDtos.cs) — client chỉ để báo lỗi sớm.

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

export function validateEmail(value) {
  const email = value.trim()
  if (!email) return 'Vui lòng nhập email.'
  if (email.length > 256) return 'Email tối đa 256 ký tự.'
  if (!EMAIL_RE.test(email)) return 'Email không hợp lệ.'
  return ''
}

export function validatePassword(value) {
  if (!value) return 'Vui lòng nhập mật khẩu.'
  if (value.length < 8 || value.length > 64) return 'Mật khẩu phải từ 8 đến 64 ký tự.'
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) return 'Mật khẩu phải có cả chữ và số.'
  return ''
}

// Trả về object lỗi theo từng ô; rỗng nghĩa là hợp lệ.
export function validateRegister({ email, password, confirmPassword }) {
  const errors = {}
  const emailError = validateEmail(email)
  const passwordError = validatePassword(password)
  if (emailError) errors.email = emailError
  if (passwordError) errors.password = passwordError
  if (!confirmPassword) errors.confirmPassword = 'Vui lòng nhập lại mật khẩu.'
  else if (confirmPassword !== password) errors.confirmPassword = 'Mật khẩu nhập lại không khớp.'
  return errors
}

// Đăng nhập chỉ kiểm tra có nhập hay chưa: áp quy tắc độ mạnh ở đây sẽ làm lộ quy tắc
// và chặn nhầm tài khoản cũ nếu sau này đổi quy tắc.
export function validateLogin({ email, password }) {
  const errors = {}
  const emailError = validateEmail(email)
  if (emailError) errors.email = emailError
  if (!password) errors.password = 'Vui lòng nhập mật khẩu.'
  return errors
}

export const hasErrors = (errors) => Object.keys(errors).length > 0
