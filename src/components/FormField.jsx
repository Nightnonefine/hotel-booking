// Ô nhập có nhãn + dòng báo lỗi bên dưới, dùng cho form đăng nhập / đăng ký.
export default function FormField({ id, label, error, ...inputProps }) {
  const errorId = `${id}-error`
  return (
    <div className={`field ${error ? 'field--invalid' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      />
      {error && (
        <p id={errorId} className="field__error">
          {error}
        </p>
      )}
    </div>
  )
}
