// `error` (optional): string shown below the field with an animated entrance.
export default function FormInput({ label, name, type = 'text', required = false, placeholder = '', rows = 4, hint, error, children, ...props }) {
  const invalid = error ? { 'aria-invalid': 'true' } : {}

  return (
    <div className="mb-6">
      {label && (
        <label htmlFor={name} className="block text-[11px] font-semibold uppercase text-[#CFCBCA]/80 mb-2" style={{ letterSpacing: '0.18em' }}>
          {label}
          {required && <span className="text-[#b58290] ml-1">*</span>}
        </label>
      )}

      {type === 'textarea' ? (
        <textarea id={name} name={name} rows={rows} placeholder={placeholder} className="field" {...invalid} {...props} />
      ) : type === 'select' ? (
        <select id={name} name={name} className="field" {...invalid} {...props}>
          {children}
        </select>
      ) : (
        <input type={type} id={name} name={name} placeholder={placeholder} className="field" {...invalid} {...props} />
      )}

      {hint && <p className="mt-1.5 text-xs text-[#CFCBCA]/60">{hint}</p>}
      {error && <p className="animate-fade-up mt-1.5 text-xs text-rose-300">{error}</p>}
    </div>
  )
}
