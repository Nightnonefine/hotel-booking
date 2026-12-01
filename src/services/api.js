import axios from 'axios'

// Backend chạy ở cổng 5080 (xem api/Properties/launchSettings.json).
// Muốn đổi thì tạo file .env với VITE_API_URL=http://localhost:xxxx/api
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5080/api'

const http = axios.create({ baseURL: API_URL, timeout: 10000 })

// Bốn phương thức HTTP mà bài tuần 2 yêu cầu, mỗi cái một hàm.
export const hotelApi = {
  list: (params) => http.get('/hotels', { params }).then((res) => res.data), // GET  (có ?page=&pageSize=)
  get: (id) => http.get(`/hotels/${id}`).then((res) => res.data), // GET  theo id
  create: (data) => http.post('/hotels', data).then((res) => res.data), // POST
  update: (id, data) => http.put(`/hotels/${id}`, data), // PUT
  remove: (id) => http.delete(`/hotels/${id}`), // DELETE
}

// Bài tuần 3: đăng ký / đăng nhập. Cả hai trả về { id, email, createdAt, lastLoginAt }.
export const authApi = {
  register: (data) => http.post('/auth/register', data).then((res) => res.data), // 201 | 400 | 409
  login: (data) => http.post('/auth/login', data).then((res) => res.data), // 200 | 400 | 401
}

// Gom lỗi từ server về dạng { field: 'thông báo' } + message chung để hiện lên form.
// 400 của ASP.NET có dạng { errors: { Email: ['...'], Password: ['...'] } }.
export function parseApiError(error) {
  if (!error.response) {
    return { message: `Không kết nối được API (${API_URL}). Backend đã chạy chưa?`, fields: {} }
  }
  const data = error.response.data || {}
  const fields = {}
  for (const [key, messages] of Object.entries(data.errors || {})) {
    const field = key.charAt(0).toLowerCase() + key.slice(1)
    fields[field] = Array.isArray(messages) ? messages[0] : String(messages)
  }
  const message = data.message || (Object.keys(fields).length ? '' : data.title || error.message)
  return { message, fields }
}
