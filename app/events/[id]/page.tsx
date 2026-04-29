import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import AppShell from '@/components/AppShell'
import EventDetailClient from './EventDetailClient'
import Link from 'next/link'

function formatCurrency(n: number | null) {
  if (!n) return '—'
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

function formatDate(d: string | null) {
  if (!d) return '—'
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
}

function formatTime(t: string | null) {
  if (!t) return null
  const [h, m] = t.split(':')
  const d = new Date()
  d.setHours(parseInt(h), parseInt(m))
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

export default async function EventDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient()

  const { data: event } = await supabase
    .from('events')
    .select('*')
    .eq('id', params.id)
    .single()

  if (!event) notFound()

  const [equipmentResult, tasksResult, proposalsResult] = await Promise.all([
    supabase.from('equipment').select('*').eq('event_id', params.id).order('item'),
    supabase.from('tasks').select('*').eq('event_id', params.id).order('due_date'),
    supabase.from('proposals').select('*').eq('event_id', params.id).order('created_at', { ascending: false }),
  ])

  const equipment = equipmentResult.data ?? []
  const tasks = tasksResult.data ?? []
  const proposals = proposalsResult.data ?? []

  const timeDisplay = formatTime(event.start_time)
    ? `${formatTime(event.start_time)}${event.end_time ? ` – ${formatTime(event.end_time)}` : ''}`
    : null

  return (
    <AppShell>
      <div className="px-8 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-6">
          <Link href="/events" className="text-muted text-sm hover:text-off-white transition-colors">
            ← Back to Events
          </Link>
          <div className="flex items-start justify-between mt-3">
            <div>
              <h1 className="font-serif text-off-white text-3xl font-semibold">{event.title}</h1>
              {event.type && (
                <p className="text-muted text-sm mt-1">{event.type}</p>
              )}
            </div>
            <div className="flex items-center gap-3 shrink-0 ml-4">
              <Link
                href={`/events/${event.id}/edit`}
                className="px-4 py-2 rounded-md text-sm font-medium transition-colors"
                style={{ backgroundColor: '#1C1C1C', color: '#EDE9E3', border: '1px solid #2A2A2A' }}
              >
                Edit
              </Link>
            </div>
          </div>
        </div>

        {/* Status bar + actions */}
        <EventDetailClient
          event={event}
          equipment={equipment}
          tasks={tasks}
          proposals={proposals}
        />

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          {/* Event Info */}
          <InfoCard title="Event Information">
            <InfoRow label="Date" value={formatDate(event.date)} />
            {timeDisplay && <InfoRow label="Time" value={timeDisplay} />}
            <InfoRow label="Venue" value={event.venue} />
            <InfoRow label="Address" value={event.address} />
            <InfoRow label="Headcount" value={event.headcount ? `${event.headcount} guests` : null} />
          </InfoCard>

          {/* Client Info */}
          <InfoCard title="Client">
            <InfoRow label="Name" value={event.client_name} />
            <InfoRow label="Company" value={event.client_company} />
            <InfoRow label="Email" value={event.client_email} link={event.client_email ? `mailto:${event.client_email}` : undefined} />
            <InfoRow label="Phone" value={event.client_phone} link={event.client_phone ? `tel:${event.client_phone}` : undefined} />
          </InfoCard>

          {/* Financials */}
          <InfoCard title="Financials">
            <InfoRow label="Total Budget" value={formatCurrency(event.budget)} highlight />
            <InfoRow label="Deposit Amount" value={formatCurrency(event.deposit_amount)} />
            <InfoRow
              label="Deposit Status"
              value={event.deposit_paid ? 'Paid ✓' : 'Unpaid'}
              valueClass={event.deposit_paid ? 'text-emerald-400' : 'text-amber-400'}
            />
          </InfoCard>

          {/* Notes */}
          {event.notes && (
            <InfoCard title="Notes / What's Included">
              <p className="text-sm text-off-white/80 leading-relaxed whitespace-pre-wrap">{event.notes}</p>
            </InfoCard>
          )}
        </div>
      </div>
    </AppShell>
  )
}

function InfoCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl p-5" style={{ backgroundColor: '#141414', border: '1px solid #2A2A2A' }}>
      <h3 className="font-serif text-off-white text-base mb-4 pb-3" style={{ borderBottom: '1px solid #2A2A2A' }}>
        {title}
      </h3>
      <div className="space-y-2">{children}</div>
    </div>
  )
}

function InfoRow({
  label,
  value,
  link,
  highlight,
  valueClass,
}: {
  label: string
  value: string | number | null | undefined
  link?: string
  highlight?: boolean
  valueClass?: string
}) {
  if (!value) return null
  return (
    <div className="flex justify-between items-baseline gap-4">
      <span className="text-xs text-muted uppercase tracking-wider shrink-0">{label}</span>
      {link ? (
        <a href={link} className="text-sm text-gold hover:text-gold-light transition-colors truncate">
          {value}
        </a>
      ) : (
        <span
          className={`text-sm truncate ${
            highlight ? 'text-off-white font-semibold font-serif text-base' : valueClass ?? 'text-off-white/80'
          }`}
        >
          {value}
        </span>
      )}
    </div>
  )
}
