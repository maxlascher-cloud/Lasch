import { EventStatus, STATUS_COLORS, STATUS_LABELS } from '@/types'

export default function StatusBadge({ status }: { status: EventStatus }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  )
}
