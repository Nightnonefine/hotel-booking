import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import '../styles/pages.css'

function formatDate(value) {
  return value ? new Date(value).toLocaleString('vi-VN') : '—'
}

// Trang chỉ vào được khi đã đăng nhập (bọc bởi RequireAuth); dữ liệu lấy từ AuthContext.
export default function Account() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <section className="page login">
      <div className="container login__inner">
        <div className="card login__card">
          <h1>Tài khoản</h1>
          <p className="login__desc">Xin chào, {user.email}!</p>

          <dl className="account__info">
            <dt>Mã người dùng</dt>
            <dd>#{user.id}</dd>
            <dt>Email</dt>
            <dd>{user.email}</dd>
            <dt>Ngày đăng ký</dt>
            <dd>{formatDate(user.createdAt)}</dd>
            <dt>Đăng nhập lúc</dt>
            <dd>{formatDate(user.lastLoginAt)}</dd>
          </dl>

          <Link to="/admin/hotels" className="btn btn--primary btn--block">
            Vào trang quản trị
          </Link>
          <button type="button" className="btn btn--outline btn--block" onClick={handleLogout}>
            Đăng xuất
          </button>
        </div>
      </div>
    </section>
  )
}
