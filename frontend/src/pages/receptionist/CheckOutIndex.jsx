import { useCallback, useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import Breadcrumbs from '../../components/Breadcrumbs'
import api from '../../lib/api'
import ErrorState from '../../components/ErrorState'
import { loadErrorMessage } from '../../lib/errors'
import { Pagination, PageHeader, PageSkeleton, EmptyState, BackLink, MovementList } from './util'

const cfg = {
  dateKey: 'check_out_date',
  dateLabel: 'Departure Date',
  suitesLabel: 'Occupied Suites',
  balanceLabel: 'Ledger Balance',
  basePath: '/receptionist/check-out',
  mobileCta: 'Process Exit',
  desktopCta: 'Clear',
  headers: ['Guest Profile', 'Departure Date', 'Occupied Suites', 'Folio Balance', ''],
  primary: false,
}

export default function CheckOutIndex() {
  const [data, setData] = useState(null)
  const [page, setPage] = useState(1)

  const [error, setError] = useState(null)

  const load = useCallback(() => {
    setError(null)
    api.get(`/receptionist/check-out?page=${page}`).then((res) => setData(res.data)).catch((err) => setError(loadErrorMessage(err)))
  }, [page])

  useEffect(() => { load() }, [load])

  if (error) return <Layout><ErrorState message={error} onRetry={load} /></Layout>
  if (!data) return <Layout><PageSkeleton rows={4} /></Layout>
  const { pendingCheckOuts, hotel } = data
  const list = pendingCheckOuts.data ?? []

  return (
    <Layout>
      <Breadcrumbs links={[
        { label: 'Receptionist Dashboard', url: '/receptionist/dashboard' },
        { label: 'Check-outs', url: '#' },
      ]} />

      <PageHeader eyebrow={hotel.name} title="Pending Departures" />

      {list.length > 0 ? (
        <>
          <MovementList list={list} cfg={cfg} />
          <Pagination meta={pendingCheckOuts} onPage={setPage} />
        </>
      ) : (
        <EmptyState icon="arrow-right">No pending departures at this time.</EmptyState>
      )}

      <div className="mt-10"><BackLink to="/receptionist/dashboard">Back to Dashboard</BackLink></div>
    </Layout>
  )
}
