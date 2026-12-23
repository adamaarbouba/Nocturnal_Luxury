export default function Card({ image, badge, title, subtitle, content, footer, className = '', children }) {
  return (
    <div className={`group glass hairline hover-lift card-glow rounded-[1.5rem] overflow-hidden ${className}`}>
      {image && (
        <div className="relative overflow-hidden h-48 bg-gradient-to-br from-[#4E3B46] to-[#383537]">
          <img src={image} alt={title ?? 'Card'} className="w-full h-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-110" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#383537] via-transparent to-transparent opacity-80" />
        </div>
      )}

      <div className="p-6">
        {badge && (
          <span className="btn-rose inline-block px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-full mb-3">
            {badge}
          </span>
        )}

        {title && <h3 className="font-serif text-2xl font-semibold text-[#EAD3CD] mb-2 leading-tight">{title}</h3>}

        {subtitle && <p className="text-sm text-[#CFCBCA]/80 mb-3 flex items-center gap-2">{subtitle}</p>}

        {content ? (
          <p className="text-sm text-[#CFCBCA] leading-relaxed mb-4">{content}</p>
        ) : (
          <div className="text-sm text-[#CFCBCA] leading-relaxed">{children}</div>
        )}

        {footer && (
          <div className="mt-4 pt-4 border-t border-[#EAD3CD]/10 flex justify-between items-center">{footer}</div>
        )}
      </div>
    </div>
  )
}
