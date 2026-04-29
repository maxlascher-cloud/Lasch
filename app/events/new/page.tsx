import AppShell from '@/components/AppShell'
import EventForm from '@/components/EventForm'
import { createEvent } from '@/lib/actions'
import Link from 'next/link'

export default function NewEventPage() {
  return (
    <AppShell>
      <div className="px-8 py-8 max-w-3xl">
        <div className="mb-8">
          <Link href="/events" className="text-muted text-sm hover:text-off-white transition-colors">
            ← Back to Events
          </Link>
          <h1 className="font-serif text-off-white text-3xl font-semibold mt-3">New Event</h1>
        </div>

        <EventForm
          onSubmit={createEvent}
          submitLabel="Create Event"
        />
      </div>
    </AppShell>
  )
}
