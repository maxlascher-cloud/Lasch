import { createClient } from '@/lib/supabase/server'
import AppShell from '@/components/AppShell'
import EventsListClient from './EventsListClient'
import Link from 'next/link'

export default async function EventsPage() {
  const supabase = createClient()
  const { data: events } = await supabase
    .from('events')
    .select('*')
    .order('date', { ascending: false })

  return (
    <AppShell>
      <div className="px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-serif text-off-white text-3xl font-semibold">Events</h1>
            <p className="text-muted text-sm mt-1">{(events ?? []).length} total events</p>
          </div>
          <Link
            href="/events/new"
            className="flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-semibold transition-colors"
            style={{ backgroundColor: '#C9A44A', color: '#0C0C0C' }}
          >
            + New Event
          </Link>
        </div>

        <EventsListClient events={events ?? []} />
      </div>
    </AppShell>
  )
}
