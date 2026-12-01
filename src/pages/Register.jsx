import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import FormField from '../components/FormField.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { parseApiError } from '../services/api.js'
import { hasErrors, validateRegister } from '../utils/validation.js'
import '../styles/pages.css'

const emptyForm = { email: '', password: '', confirmPassword: '' }

export default function Register() {
  const { register, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)

  if (isAuthenticated) return <Navigate to="/account" replace />

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: '' }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setServerError('')

    const clientErrors = validateRegister(form)
    setErrors(clientErrors)
    if (hasErrors(clientErrors)) return

    setBusy(true)
    try {
      const created = await register(form.email, form.password)
      navigate('/login', {
        replace: true,
        state: { registered: true, email: created.email, from: location.state?.from },
      })
    } catch (err) {
      const { message, fields } = parseApiError(err)
      setErrors(fields)
      setServerError(message)
      setBusy(false)
    }
  }

  return (
    <section className="page login">
      <div className="container login__inner">
        <div className="card login__card">
          <h1>Đăng ký</h1>
          <p className="login__desc">Tạo tài khoản AzureStay bằng email và mật khẩu.</p>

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
              autoComplete="new-password"
              placeholder="Ít nhất 8 ký tự, có chữ và số"
              value={form.password}
              error={errors.password}
              onChange={(e) => setField('password', e.target.value)}
            />
            <FormField
              id="confirmPassword"
              label="Nhập lại mật khẩu"
              type="password"
              autoComplete="new-password"
              value={form.confirmPassword}
              error={errors.confirmPassword}
              onChange={(e) => setField('confirmPassword', e.target.value)}
            />

            <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
              {busy ? 'Đang tạo tài khoản…' : 'Đăng ký'}
            </button>
          </form>

          <p className="login__switch">
            Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
          </p>
        </div>
      </div>
    </section>
  )
}
