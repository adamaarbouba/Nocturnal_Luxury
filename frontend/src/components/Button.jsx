const variants = {
  primary: 'btn-rose btn-shine',
  secondary: 'text-[#EAD3CD] bg-[#EAD3CD]/5 border border-[#EAD3CD]/15 hover:bg-[#EAD3CD]/10 hover:border-[#b58290]/50 btn-shine',
  outline: 'bg-transparent text-[#d9b0bb] border border-[#A0717F] hover:bg-[#A0717F] hover:text-white hover:shadow-[0_10px_30px_-10px_rgba(160,113,127,0.7)]',
  subtle: 'bg-transparent text-[#CFCBCA] hover:text-[#EAD3CD] hover:bg-[#EAD3CD]/5',
}

const sizes = {
  sm: 'px-3.5 py-1.5 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3 text-sm',
  xl: 'px-9 py-4 text-base',
}

// `loading` (optional) shows a spinner and disables the button.
export default function Button({ variant = 'primary', size = 'md', rounded = 'rounded-lg', className = '', loading = false, disabled, children, ...props }) {
  return (
    <button
      className={`${variants[variant] ?? variants.primary} ${sizes[size] ?? sizes.md} ${rounded} press font-semibold tracking-wide flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <span className="spinner" aria-hidden="true" />}
      {children}
    </button>
  )
}
