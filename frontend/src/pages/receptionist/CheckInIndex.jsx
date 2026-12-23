import { useCallback, useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import Breadcrumbs from '../../components/Breadcrumbs'
import api from '../../lib/api'
import ErrorState from '../../components/ErrorState'
import { loadErrorMessage } from '../../lib/errors'
import { Pagination, PageHeader, PageSkeleton, EmptyState, BackLink, MovementList } from './util'

const cfg = {
  dateKey: 'check_in_date',
  dateLabel: 'Arrival Date',
  suitesLabel: 'Assigned Suites',
  balanceLabel: 'Ledger Balance',
  basePath: '/receptionist/check-in',
  mobileCta: 'Process Arrival',
  desktopCta: 'Commence',
  headers: ['Guest Profile', 'Arrival Date', 'Allocated Suites', 'Folio Balance', ''],
  primary: true,
}

export default function CheckInIndex() {
  const [data, setData] = useState(null)
  const [page, setPage] = useState(1)

  const [error, setError] = useState(null)

  const load = useCallback(() => {
    setError(null)
    api.get(`/receptionist/check-in?page=${page}`).then((res) => setData(res.data)).catch((err) => setError(loadErrorMessage(err)))
  }, [page])

  useEffect(() => { load() }, [load])

  if (error) return <Layout><ErrorState message={error} onRetry={load} /></Layout>
  if (!data) return <Layout><PageSkeleton rows={4} /></Layout>
  const { pendingCheckIns, hotel } = data
  const list = pendingCheckIns.data ?? []

  return (
    <Layout>
      <Breadcrumbs links={[
        { label: 'Receptionist Dashboard', url: '/receptionist/dashboard' },
        { label: 'Check-ins', url: '#' },
      ]} />

      <PageHeader eyebrow={hotel.name} title="Pending Arrivals" />

      {list.length > 0 ? (
        <>
          <MovementList list={list} cfg={cfg} />
          <Pagination meta={pendingCheckIns} onPage={setPage} />
        </>
      ) : (
        <EmptyState icon="check">No pending arrivals at this time.</EmptyState>
      )}

      <div className="mt-10"><BackLink to="/receptionist/dashboard">Back to Dashboard</BackLink></div>
    </Layout>
  )
}
