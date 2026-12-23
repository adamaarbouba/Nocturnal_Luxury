import Navbar from './Navbar'
import Footer from './Footer'

// Ports layouts/app.blade.php. Session flash alerts are page-local in the SPA:
// pass rendered <Alert> elements via the `flash` prop.
// The page background (gradient + grain) lives on <body> in index.css.
export default function Layout({ flash, children }) {
  return (
    <div className="font-sans text-[#CFCBCA] antialiased min-h-screen flex flex-col overflow-x-clip">
      <Navbar />

      {flash && <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 w-full">{flash}</div>}

      <main className="flex-1 page-enter">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">{children}</div>
      </main>

      <Footer />
    </div>
  )
}
