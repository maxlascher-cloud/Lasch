'use client'

import EventForm from '@/components/EventForm'
import { updateEvent } from '@/lib/actions'
import { EventWithRelations } from '@/types'

export default function EditEventForm({
  eventId,
  initialData,
}: {
  eventId: string
  initialData: Partial<EventWithRelations>
}) {
  async function handleUpdate(formData: FormData) {
    return updateEvent(eventId, formData)
  }

  return (
    <EventForm
      initialData={initialData}
      onSubmit={handleUpdate}
      submitLabel="Save Changes"
    />
  )
}
