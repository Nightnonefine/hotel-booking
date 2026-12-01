import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authApi } from '../services/api.js'

const STORAGE_KEY = 'azurestay.user'

const AuthContext = createContext(null)

// Đọc user đã lưu; dữ liệu hỏng (bị sửa tay trong DevTools...) thì coi như chưa đăng nhập.
function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const user = JSON.parse(raw)
    return user && typeof user.email === 'string' ? user : null
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return null
  }
}

export function AuthProvider({ children }) {
  // Khởi tạo từ localStorage nên F5 vẫn giữ trạng thái đăng nhập.
  const [user, setUser] = useState(readStoredUser)

  // Mọi thay đổi user đều đi qua đây để state và localStorage luôn khớp nhau.
  const saveUser = useCallback((next) => {
    if (next) localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    else localStorage.removeItem(STORAGE_KEY)
    setUser(next)
  }, [])

  // Đăng nhập / đăng xuất ở tab khác thì tab này cập nhật theo.
  useEffect(() => {
    function onStorage(event) {
      if (event.key === STORAGE_KEY || event.key === null) setUser(readStoredUser())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const login = useCallback(
    async (email, password) => {
      const loggedIn = await authApi.login({ email: email.trim(), password })
      saveUser(loggedIn)
      return loggedIn
    },
    [saveUser],
  )

  // Đăng ký chỉ tạo tài khoản; người dùng vẫn phải đăng nhập để server kiểm tra lại mật khẩu.
  const register = useCallback((email, password) => authApi.register({ email: email.trim(), password }), [])

  const logout = useCallback(() => saveUser(null), [saveUser])

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), login, register, logout }),
    [user, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth() phải được dùng bên trong <AuthProvider>')
  return context
}
