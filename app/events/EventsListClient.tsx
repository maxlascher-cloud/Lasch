'use client'

import { useState } from 'react'
import Link from 'next/link'
import StatusBadge from '@/components/StatusBadge'
import { Event, EventStatus, STATUS_LABELS } from '@/types'

const ALL_STATUSES: EventStatus[] = [
  'inquiry',
  'proposal_sent',
  'deposit_paid',
  'confirmed',
  'completed',
  'cancelled',
]

function formatCurrency(n: number | null) {
  if (!n) return '—'
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

function formatDate(d: string | null) {
  if (!d) return '—'
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function EventsListClient({ events }: { events: Event[] }) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<EventStatus | 'all'>('all')

  const filtered = events.filter((e) => {
    const matchStatus = statusFilter === 'all' || e.status === statusFilter
    const q = search.toLowerCase()
    const matchSearch =
      !q ||
      e.title.toLowerCase().includes(q) ||
      (e.client_name ?? '').toLowerCase().includes(q) ||
      (e.venue ?? '').toLowerCase().includes(q)
    return matchStatus && matchSearch
  })

  return (
    <div>
      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <input
          type="text"
          placeholder="Search by title, client, venue…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
          style={{ backgroundColor: '#1C1C1C', border: '1px solid #2A2A2A', color: '#EDE9E3' }}
        />

        <div className="flex flex-wrap gap-2">
          <FilterChip
            label="All"
            active={statusFilter === 'all'}
            onClick={() => setStatusFilter('all')}
          />
          {ALL_STATUSES.map((s) => (
            <FilterChip
              key={s}
              label={STATUS_LABELS[s]}
              active={statusFilter === s}
              onClick={() => setStatusFilter(s)}
            />
          ))}
        </div>
      </div>

      {/* Table */}
      <div
        className="rounded-xl overflow-hidden"
        style={{ border: '1px solid #2A2A2A' }}
      >
        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center" style={{ backgroundColor: '#141414' }}>
            <p className="text-muted">No events found.</p>
          </div>
        ) : (
          <table className="w-full text-sm" style={{ backgroundColor: '#141414' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #2A2A2A' }}>
                {['Event', 'Client', 'Date', 'Budget', 'Status'].map((h) => (
                  <th
                    key={h}
                    className="text-left px-4 py-3 text-xs font-medium uppercase tracking-widest"
                    style={{ color: '#9A9490' }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((event, i) => (
                <tr
                  key={event.id}
                  style={{
                    borderBottom: i < filtered.length - 1 ? '1px solid #1e1e1e' : undefined,
                  }}
                  className="hover:bg-white/[0.03] transition-colors"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/events/${event.id}`}
                      className="text-off-white font-medium hover:text-gold transition-colors"
                    >
                      {event.title}
                    </Link>
                    {event.type && (
                      <p className="text-xs text-muted mt-0.5">{event.type}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-off-white/80">
                    {event.client_name ?? '—'}
                    {event.client_company && (
                      <p className="text-xs text-muted">{event.client_company}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-off-white/80 whitespace-nowrap">
                    {formatDate(event.date)}
                  </td>
                  <td className="px-4 py-3 text-off-white/80 whitespace-nowrap">
                    {formatCurrency(event.budget)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={event.status as EventStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <p className="text-xs text-muted mt-3">
        {filtered.length} of {events.length} events
      </p>
    </div>
  )
}

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-1.5 rounded-md text-xs font-medium transition-colors"
      style={
        active
          ? { backgroundColor: '#C9A44A20', color: '#C9A44A', border: '1px solid #C9A44A50' }
          : { backgroundColor: '#1C1C1C', color: '#9A9490', border: '1px solid #2A2A2A' }
      }
    >
      {label}
    </button>
  )
}
