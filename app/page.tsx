import { createClient } from '@/lib/supabase/server'
import AppShell from '@/components/AppShell'
import StatusBadge from '@/components/StatusBadge'
import Link from 'next/link'
import { EventStatus } from '@/types'

function formatCurrency(n: number | null) {
  if (!n) return '—'
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

function formatDate(d: string | null) {
  if (!d) return '—'
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default async function DashboardPage() {
  const supabase = createClient()

  const today = new Date().toISOString().split('T')[0]

  const [eventsResult, tasksResult, proposalsResult] = await Promise.all([
    supabase.from('events').select('*').order('date', { ascending: true }),
    supabase.from('tasks').select('*').eq('done', false),
    supabase.from('proposals').select('event_id'),
  ])

  const events = eventsResult.data ?? []
  const overdueTasks = tasksResult.data ?? []
  const sentProposalEventIds = new Set((proposalsResult.data ?? []).map((p) => p.event_id))

  const totalEvents = events.length
  const upcomingEvents = events.filter(
    (e) => e.date && e.date >= today && !['completed', 'cancelled'].includes(e.status)
  )
  const pendingDeposits = events.filter(
    (e) => !e.deposit_paid && e.deposit_amount && !['completed', 'cancelled'].includes(e.status)
  )
  const completedRevenue = events
    .filter((e) => e.status === 'completed')
    .reduce((sum, e) => sum + (e.budget ?? 0), 0)

  const needsAttention: { label: string; href: string; detail: string }[] = []

  events.forEach((e) => {
    if (!['completed', 'cancelled'].includes(e.status) && !sentProposalEventIds.has(e.id) && e.status === 'inquiry') {
      needsAttention.push({
        label: `${e.title} — proposal not sent`,
        href: `/events/${e.id}`,
        detail: e.client_name ?? 'No client',
      })
    }
    if (!e.deposit_paid && e.deposit_amount && !['completed', 'cancelled'].includes(e.status)) {
      needsAttention.push({
        label: `${e.title} — deposit unpaid`,
        href: `/events/${e.id}`,
        detail: formatCurrency(e.deposit_amount),
      })
    }
  })

  overdueTasks
    .filter((t) => t.due_date && t.due_date < today)
    .slice(0, 5)
    .forEach((t) => {
      needsAttention.push({
        label: `Overdue task: ${t.title}`,
        href: `/events/${t.event_id}`,
        detail: `Due ${formatDate(t.due_date)}`,
      })
    })

  const nextFive = upcomingEvents.slice(0, 5)

  return (
    <AppShell>
      <div className="px-8 py-8 max-w-5xl">
        <div className="mb-8">
          <h1 className="font-serif text-off-white text-3xl font-semibold">Dashboard</h1>
          <p className="text-muted text-sm mt-1">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total Events" value={totalEvents.toString()} />
          <StatCard label="Upcoming" value={upcomingEvents.length.toString()} accent />
          <StatCard label="Pending Deposits" value={pendingDeposits.length.toString()} warn={pendingDeposits.length > 0} />
          <StatCard label="Completed Revenue" value={formatCurrency(completedRevenue)} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div
            className="rounded-xl p-6"
            style={{ backgroundColor: '#141414', border: '1px solid #2A2A2A' }}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-off-white text-lg">Upcoming Events</h2>
              <Link href="/events" className="text-gold text-xs hover:text-gold-light transition-colors">
                View all →
              </Link>
            </div>

            {nextFive.length === 0 ? (
              <p className="text-muted text-sm">No upcoming events.</p>
            ) : (
              <div className="space-y-1">
                {nextFive.map((event) => (
                  <Link
                    key={event.id}
                    href={`/events/${event.id}`}
                    className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-white/5 transition-colors -mx-3 group"
                  >
                    <div>
                      <p className="text-sm text-off-white font-medium group-hover:text-gold transition-colors">
                        {event.title}
                      </p>
                      <p className="text-xs text-muted mt-0.5">
                        {formatDate(event.date)} · {event.venue ?? 'No venue'}
                      </p>
                    </div>
                    <StatusBadge status={event.status as EventStatus} />
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div
            className="rounded-xl p-6"
            style={{ backgroundColor: '#141414', border: '1px solid #2A2A2A' }}
          >
            <h2 className="font-serif text-off-white text-lg mb-4">Needs Attention</h2>

            {needsAttention.length === 0 ? (
              <p className="text-muted text-sm">Everything looks good.</p>
            ) : (
              <div className="space-y-1">
                {needsAttention.slice(0, 8).map((item, i) => (
                  <Link
                    key={i}
                    href={item.href}
                    className="flex items-start justify-between py-2.5 px-3 rounded-lg hover:bg-white/5 transition-colors -mx-3 group"
                  >
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 text-amber-500 shrink-0 text-xs">▲</span>
                      <p className="text-sm text-off-white/80 group-hover:text-off-white transition-colors">
                        {item.label}
                      </p>
                    </div>
                    <span className="text-xs text-muted ml-2 shrink-0">{item.detail}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  )
}

function StatCard({
  label,
  value,
  accent,
  warn,
}: {
  label: string
  value: string
  accent?: boolean
  warn?: boolean
}) {
  return (
    <div
      className="rounded-xl p-5"
      style={{ backgroundColor: '#141414', border: '1px solid #2A2A2A' }}
    >
      <p className="text-muted text-xs uppercase tracking-widest font-medium">{label}</p>
      <p
        className={`font-serif text-2xl mt-2 font-semibold ${
          accent ? 'text-gold' : warn ? 'text-amber-400' : 'text-off-white'
        }`}
      >
        {value}
      </p>
    </div>
  )
}
