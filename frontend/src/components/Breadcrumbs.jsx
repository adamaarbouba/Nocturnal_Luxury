import { Link } from 'react-router-dom'
import { Fragment } from 'react'

export default function Breadcrumbs({ links = [] }) {
  if (!links.length) return null

  return (
    <nav className="animate-fade-in flex items-center flex-wrap gap-2 text-[10px] font-bold uppercase mb-6" style={{ letterSpacing: '0.2em' }} aria-label="Breadcrumb">
      {links.map((link, index) =>
        index !== links.length - 1 ? (
          <Fragment key={index}>
            <Link to={link.url} className="link-underline text-[#b58290] hover:text-[#EAD3CD] transition-colors duration-300">
              {link.label}
            </Link>
            <span className="text-[#EAD3CD]/25 mx-1">/</span>
          </Fragment>
        ) : (
          <span key={index} className="text-[#EAD3CD]/80" aria-current="page">
            {link.label}
          </span>
        )
      )}
    </nav>
  )
}
