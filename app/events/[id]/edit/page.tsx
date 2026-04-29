import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import AppShell from '@/components/AppShell'
import Link from 'next/link'
import EditEventForm from './EditEventForm'

export default async function EditEventPage({ params }: { params: { id: string } }) {
  const supabase = createClient()

  const { data: event } = await supabase
    .from('events')
    .select('*')
    .eq('id', params.id)
    .single()

  if (!event) notFound()

  const [equipmentResult, tasksResult] = await Promise.all([
    supabase.from('equipment').select('*').eq('event_id', params.id).order('item'),
    supabase.from('tasks').select('*').eq('event_id', params.id).order('due_date'),
  ])

  const initialData = {
    ...event,
    equipment: equipmentResult.data ?? [],
    tasks: tasksResult.data ?? [],
  }

  return (
    <AppShell>
      <div className="px-8 py-8 max-w-3xl">
        <div className="mb-8">
          <Link href={`/events/${params.id}`} className="text-muted text-sm hover:text-off-white transition-colors">
            ← Back to Event
          </Link>
          <h1 className="font-serif text-off-white text-3xl font-semibold mt-3">Edit Event</h1>
          <p className="text-muted text-sm mt-1">{event.title}</p>
        </div>

        <EditEventForm eventId={params.id} initialData={initialData} />
      </div>
    </AppShell>
  )
}
