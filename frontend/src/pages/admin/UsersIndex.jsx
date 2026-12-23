import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Layout from '../../components/Layout'
import Breadcrumbs from '../../components/Breadcrumbs'
import Icon from '../../components/Icon'
import Pagination from './Pagination'
import { Aurora, Avatar, CountUp, EmptyState, Label, PageHeader, Pill } from './ui'
import api from '../../lib/api'

const fmtDate = (s) => new Date(s).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
const ucfirst = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '')
const skeletonRows = [0, 1, 2, 3, 4]

export default function UsersIndex() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [data, setData] = useState(null)
  const [search, setSearch] = useState(searchParams.get('search') ?? '')
  const [role, setRole] = useState(searchParams.get('role') ?? '')

  const activeSearch = searchParams.get('search') ?? ''
  const activeRole = searchParams.get('role') ?? ''
  const page = searchParams.get('page') ?? '1'

  useEffect(() => {
    api
      .get('/admin/users', { params: { search: activeSearch || undefined, role: activeRole || undefined, page } })
      .then((res) => setData(res.data))
      .catch(() => setData({ error: true }))
  }, [activeSearch, activeRole, page])

  const submit = (e) => {
    e.preventDefault()
    const params = {}
    if (search) params.search = search
    if (role) params.role = role
    setSearchParams(params)
  }

  const users = data?.users
  const roles = data?.roles ?? []

  return (
    <Layout>
      <Aurora />
      <div className="relative z-10">
        <Breadcrumbs links={[
          { label: 'Admin Dashboard', url: '/admin' },
          { label: 'User Directory', url: '#' },
        ]} />

        <PageHeader eyebrow="System Registry" title="User Directory" subtitle="Manage access, roles, and privileges across the Nocturnal Luxury network">
          <div className="glass hairline rounded-2xl px-7 py-4 text-right">
            <Label>Total Registered</Label>
            <p className="font-serif text-4xl font-semibold text-[#EAD3CD] mt-1 leading-none">{users?.total != null ? <CountUp value={users.total} duration={900} /> : '—'}</p>
          </div>
        </PageHeader>

        {/* Search & filter */}
        <div className="glass-strong hairline rounded-3xl p-6 sm:p-8 mb-8 relative overflow-hidden animate-fade-up" style={{ '--i': 2 }}>
          <div className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full bg-[#A0717F]/15 blur-3xl" />
          <form onSubmit={submit} className="relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
              <div className="lg:col-span-5">
                <label htmlFor="search" className="block text-[10px] font-bold uppercase text-[#b58290] mb-3" style={{ letterSpacing: '0.22em' }}>Identity Search</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Icon name="magnifying-glass" size="sm" className="text-[#b58290]" />
                  </div>
                  <input
                    type="text" id="search" placeholder="Query by name, email..."
                    value={search} onChange={(e) => setSearch(e.target.value)}
                    className="field" style={{ paddingLeft: '3rem' }}
                  />
                </div>
              </div>

              <div className="lg:col-span-4">
                <label htmlFor="role" className="block text-[10px] font-bold uppercase text-[#b58290] mb-3" style={{ letterSpacing: '0.22em' }}>Classification</label>
                <select id="role" value={role} onChange={(e) => setRole(e.target.value)} className="field cursor-pointer">
                  <option value="">Global (All Roles)</option>
                  {roles.map((r) => (
                    <option key={r.slug} value={r.slug}>{ucfirst(r.slug)}</option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-3 flex flex-col gap-2">
                <button type="submit" className="btn-rose btn-shine press w-full py-4 rounded-xl text-[11px] font-bold uppercase" style={{ letterSpacing: '0.2em' }}>
                  Execute Query
                </button>
                {(activeSearch || activeRole) && (
                  <button
                    type="button"
                    onClick={() => { setSearch(''); setRole(''); setSearchParams({}) }}
                    className="link-underline self-center py-2 text-[10px] font-bold uppercase text-[#CFCBCA] hover:text-[#EAD3CD] transition-colors"
                    style={{ letterSpacing: '0.2em' }}
                  >
                    Clear Parameters
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>

        {/* Directory */}
        <div className="glass hairline rounded-3xl overflow-hidden relative animate-fade-up" style={{ '--i': 3 }}>
          {!data ? (
            <div className="p-6 sm:p-8 space-y-4" role="status" aria-label="Loading users">
              {skeletonRows.map((i) => <div key={i} className="skeleton h-16 rounded-2xl" style={{ opacity: 1 - i * 0.14 }} />)}
              <span className="sr-only">Loading…</span>
            </div>
          ) : users?.data?.length > 0 ? (
            <>
              <div className="scroll-x relative">
                <table className="w-full text-left whitespace-nowrap min-w-[52rem]">
                  <thead>
                    <tr className="border-b border-[#EAD3CD]/10 bg-[#1A1515]/40">
                      {['Identity', 'Contact', 'Classification', 'Registration', 'Action'].map((h) => (
                        <th key={h} className="px-7 py-5 text-[10px] font-bold text-[#b58290] uppercase" style={{ letterSpacing: '0.22em' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAD3CD]/8">
                    {users.data.map((user, i) => (
                      <tr key={user.id} className="group hover:bg-[#A0717F]/10 transition-colors duration-300 animate-fade-up" style={{ '--i': Math.min(i, 8) }}>
                        <td className="px-7 py-5">
                          <Link to={`/admin/users/${user.id}`} className="flex items-center gap-4">
                            <Avatar name={user.name} />
                            <span className="flex flex-col">
                              <span className="font-serif text-xl font-semibold text-[#EAD3CD] group-hover:text-[#e3b9c4] transition-colors">{user.name}</span>
                              {user.banned_at ? (
                                <span className="inline-flex items-center gap-1.5 mt-1 text-[9px] font-bold uppercase text-rose-300" style={{ letterSpacing: '0.2em' }}>
                                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span> Sanctioned
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 mt-1 text-[9px] font-bold uppercase text-emerald-300 opacity-70 group-hover:opacity-100 transition-opacity" style={{ letterSpacing: '0.2em' }}>
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300"></span> Active
                                </span>
                              )}
                            </span>
                          </Link>
                        </td>
                        <td className="px-7 py-5">
                          <div className="flex flex-col">
                            <span className="text-sm text-[#CFCBCA]">{user.email}</span>
                            <span className="text-[11px] text-[#CFCBCA]/55 mt-1 tracking-widest">{user.phone ?? 'Unregistered'}</span>
                          </div>
                        </td>
                        <td className="px-7 py-5"><Pill tone="rose">{ucfirst(user.role?.slug)}</Pill></td>
                        <td className="px-7 py-5"><span className="text-sm text-[#EAD3CD]">{fmtDate(user.created_at)}</span></td>
                        <td className="px-7 py-5">
                          <Link
                            to={`/admin/users/${user.id}`}
                            className="press inline-flex items-center gap-2 px-4 py-2.5 border border-[#EAD3CD]/15 rounded-xl text-[10px] font-bold uppercase text-[#CFCBCA] hover:text-white hover:bg-[#A0717F] hover:border-[#A0717F] transition-all duration-300"
                            style={{ letterSpacing: '0.2em' }}
                          >
                            Dossier →
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {users.last_page > 1 && (
                <div className="px-7 py-6 border-t border-[#EAD3CD]/10 bg-[#1A1515]/25 flex justify-center">
                  <Pagination
                    paginator={users}
                    onPage={(p) => {
                      const params = {}
                      if (activeSearch) params.search = activeSearch
                      if (activeRole) params.role = activeRole
                      params.page = String(p)
                      setSearchParams(params)
                    }}
                  />
                </div>
              )}
            </>
          ) : (
            <EmptyState
              icon="users"
              title="No Identities Found"
              action={
                <button
                  type="button"
                  onClick={() => { setSearch(''); setRole(''); setSearchParams({}) }}
                  className="btn-rose btn-shine press px-8 py-4 rounded-xl text-[11px] font-bold uppercase"
                  style={{ letterSpacing: '0.24em' }}
                >
                  Clear Parameters
                </button>
              }
            >
              The system registry query returned no results matching your exact classification criteria.
            </EmptyState>
          )}
        </div>
      </div>
    </Layout>
  )
}
