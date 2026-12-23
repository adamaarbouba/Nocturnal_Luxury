import { useState } from 'react'
import Icon from './Icon'

const variants = {
  success: { box: 'bg-emerald-400/10 text-emerald-200 border-emerald-300/25', bar: 'bg-emerald-300', icon: 'check-circle' },
  error: { box: 'bg-rose-500/10 text-rose-200 border-rose-300/30', bar: 'bg-rose-400', icon: 'alert' },
  warning: { box: 'bg-amber-400/10 text-amber-200 border-amber-300/25', bar: 'bg-amber-300', icon: 'alert' },
  info: { box: 'bg-[#A0717F]/10 text-[#EAD3CD] border-[#A0717F]/35', bar: 'bg-[#b58290]', icon: 'sparkles' },
}

export default function Alert({ variant = 'info', dismissible = true, title, className = '', children }) {
  const [visible, setVisible] = useState(true)
  if (!visible) return null
  const v = variants[variant] ?? variants.info

  return (
    <div className={`animate-fade-up relative overflow-hidden p-4 pl-5 border rounded-xl backdrop-blur-sm ${v.box} flex items-start gap-3 ${className}`} role="alert">
      <span className={`absolute left-0 top-0 bottom-0 w-1 ${v.bar}`} />
      <Icon name={v.icon} size="sm" className="mt-0.5 shrink-0" />
      <div className="flex-1 min-w-0">
        {title && <h4 className="font-sans font-semibold mb-1">{title}</h4>}
        <div className="text-sm leading-relaxed">{children}</div>
      </div>
      {dismissible && (
        <button type="button" onClick={() => setVisible(false)} aria-label="Dismiss" className="press shrink-0 opacity-60 hover:opacity-100 transition-opacity">
          <Icon name="close" size="sm" />
        </button>
      )}
    </div>
  )
}
