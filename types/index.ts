export type EventStatus =
  | 'inquiry'
  | 'proposal_sent'
  | 'deposit_paid'
  | 'confirmed'
  | 'completed'
  | 'cancelled'

export type EventType =
  | 'Private Dinner'
  | 'Corporate Event'
  | 'Birthday'
  | 'Wedding'
  | 'Ticketed Event'
  | 'Cocktail Party'
  | 'Rooftop Event'
  | 'Bar/Bat Mitzvah'
  | 'Networking Event'
  | 'Other'

export interface Event {
  id: string
  title: string
  status: EventStatus
  type: string | null
  client_name: string | null
  client_email: string | null
  client_phone: string | null
  client_company: string | null
  date: string | null
  start_time: string | null
  end_time: string | null
  venue: string | null
  address: string | null
  headcount: number | null
  budget: number | null
  deposit_amount: number | null
  deposit_paid: boolean
  stripe_payment_link: string | null
  stripe_payment_link_id: string | null
  notes: string | null
  created_at: string
}

export interface Equipment {
  id: string
  event_id: string
  item: string
  qty: number
  checked: boolean
}

export interface Task {
  id: string
  event_id: string
  title: string
  due_date: string | null
  done: boolean
}

export interface Proposal {
  id: string
  event_id: string
  created_at: string
  viewed_at: string | null
}

export interface EventWithRelations extends Event {
  equipment: Equipment[]
  tasks: Task[]
}

export const EVENT_TYPES: EventType[] = [
  'Private Dinner',
  'Corporate Event',
  'Birthday',
  'Wedding',
  'Ticketed Event',
  'Cocktail Party',
  'Rooftop Event',
  'Bar/Bat Mitzvah',
  'Networking Event',
  'Other',
]

export const EQUIPMENT_PRESETS = [
  'Tables',
  'Chairs',
  'Linens',
  'Glassware',
  'Bar Setup',
  'Ice Bins',
  'Sound System',
  'Lighting Rig',
  'Microphone',
  'Projector',
  'Photo Booth',
  'Backdrop',
  'Stage',
  'Dance Floor',
  'Generator',
  'Coolers',
  'Serving Trays',
  'Chafing Dishes',
  'Tent/Canopy',
]

export const STATUS_LABELS: Record<EventStatus, string> = {
  inquiry: 'Inquiry',
  proposal_sent: 'Proposal Sent',
  deposit_paid: 'Deposit Paid',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export const STATUS_COLORS: Record<EventStatus, string> = {
  inquiry: 'bg-zinc-700 text-zinc-300',
  proposal_sent: 'bg-blue-900/60 text-blue-300',
  deposit_paid: 'bg-amber-900/60 text-amber-300',
  confirmed: 'bg-emerald-900/60 text-emerald-300',
  completed: 'bg-zinc-600 text-zinc-200',
  cancelled: 'bg-red-900/60 text-red-400',
}
