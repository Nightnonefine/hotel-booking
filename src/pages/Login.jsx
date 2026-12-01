import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import FormField from '../components/FormField.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { parseApiError } from '../services/api.js'
import { hasErrors, validateLogin } from '../utils/validation.js'
import '../styles/pages.css'

export default function Login() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Vừa đăng ký xong thì Register chuyển sang đây kèm email để điền sẵn.
  const [form, setForm] = useState({ email: location.state?.email ?? '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)

  const redirectTo = location.state?.from || '/account'

  if (isAuthenticated && !busy) return <Navigate to={redirectTo} replace />

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: '' }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setServerError('')

    const clientErrors = validateLogin(form)
    setErrors(clientErrors)
    if (hasErrors(clientErrors)) return

    setBusy(true)
    try {
      await login(form.email, form.password)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      const { message, fields } = parseApiError(err)
      setErrors(fields)
      setServerError(message)
      setForm((prev) => ({ ...prev, password: '' }))
      setBusy(false)
    }
  }

  return (
    <section className="page login">
      <div className="container login__inner">
        <div className="card login__card">
          <h1>Đăng nhập</h1>
          <p className="login__desc">Đăng nhập bằng email đã đăng ký để quản lý khách sạn và đơn đặt phòng.</p>

          {location.state?.registered && !serverError && (
            <p className="form-success">Đăng ký thành công! Mời bạn đăng nhập.</p>
          )}
          {serverError && <p className="form-error">{serverError}</p>}

          <form onSubmit={handleSubmit} noValidate>
            <FormField
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="ban@example.com"
              value={form.email}
              error={errors.email}
              onChange={(e) => setField('email', e.target.value)}
            />
            <FormField
              id="password"
              label="Mật khẩu"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={form.password}
              error={errors.password}
              onChange={(e) => setField('password', e.target.value)}
            />

            <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
              {busy ? 'Đang đăng nhập…' : 'Đăng nhập'}
            </button>
          </form>

          <p className="login__switch">
            Chưa có tài khoản? <Link to="/register" state={location.state?.from ? { from: location.state.from } : undefined}>Đăng ký</Link>
          </p>
        </div>
      </div>
    </section>
  )
}
