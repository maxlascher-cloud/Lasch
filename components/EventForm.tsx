'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { EventWithRelations, EVENT_TYPES, EQUIPMENT_PRESETS } from '@/types'

type EquipmentRow = { id?: string; item: string; qty: number; checked: boolean }
type TaskRow = { id?: string; title: string; due_date: string; done: boolean }

interface Props {
  initialData?: Partial<EventWithRelations>
  onSubmit: (formData: FormData) => Promise<{ error?: string; id?: string }>
  submitLabel?: string
}

export default function EventForm({ initialData, onSubmit, submitLabel = 'Save Event' }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const [equipment, setEquipment] = useState<EquipmentRow[]>(
    initialData?.equipment ?? []
  )
  const [tasks, setTasks] = useState<TaskRow[]>(
    (initialData?.tasks ?? []).map((t) => ({
      ...t,
      due_date: t.due_date ?? '',
    }))
  )
  const [autocompleteFor, setAutocompleteFor] = useState<number | null>(null)
  const [autocompleteQuery, setAutocompleteQuery] = useState('')
  const [depositPaid, setDepositPaid] = useState(initialData?.deposit_paid ?? false)

  function addEquipment() {
    setEquipment((prev) => [...prev, { item: '', qty: 1, checked: false }])
  }

  function removeEquipment(i: number) {
    setEquipment((prev) => prev.filter((_, idx) => idx !== i))
  }

  function updateEquipment(i: number, field: keyof EquipmentRow, value: string | number | boolean) {
    setEquipment((prev) =>
      prev.map((row, idx) => (idx === i ? { ...row, [field]: value } : row))
    )
  }

  function addTask() {
    setTasks((prev) => [...prev, { title: '', due_date: '', done: false }])
  }

  function removeTask(i: number) {
    setTasks((prev) => prev.filter((_, idx) => idx !== i))
  }

  function updateTask(i: number, field: keyof TaskRow, value: string | boolean) {
    setTasks((prev) =>
      prev.map((row, idx) => (idx === i ? { ...row, [field]: value } : row))
    )
  }

  const filteredPresets = EQUIPMENT_PRESETS.filter(
    (p) => autocompleteQuery && p.toLowerCase().includes(autocompleteQuery.toLowerCase())
  )

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    const form = e.currentTarget
    const formData = new FormData(form)
    formData.set('deposit_paid', depositPaid ? 'true' : 'false')
    formData.set('equipment', JSON.stringify(equipment))
    formData.set('tasks', JSON.stringify(tasks))

    startTransition(async () => {
      const result = await onSubmit(formData)
      if (result.error) {
        setError(result.error)
      } else if (result.id) {
        router.push(`/events/${result.id}`)
        router.refresh()
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 pb-16">
      {/* Basic Info */}
      <Section title="Event Details">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Event Title" required>
            <input
              name="title"
              type="text"
              defaultValue={initialData?.title ?? ''}
              placeholder="e.g. Smith Wedding Reception"
              required
            />
          </Field>
          <Field label="Event Type">
            <select name="type" defaultValue={initialData?.type ?? ''}>
              <option value="">Select type…</option>
              {EVENT_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </Field>
          <Field label="Status">
            <select name="status" defaultValue={initialData?.status ?? 'inquiry'}>
              <option value="inquiry">Inquiry</option>
              <option value="proposal_sent">Proposal Sent</option>
              <option value="deposit_paid">Deposit Paid</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </Field>
        </div>
      </Section>

      {/* Client Info */}
      <Section title="Client Information">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Client Name">
            <input name="client_name" type="text" defaultValue={initialData?.client_name ?? ''} placeholder="Full name" />
          </Field>
          <Field label="Client Email">
            <input name="client_email" type="email" defaultValue={initialData?.client_email ?? ''} placeholder="email@example.com" />
          </Field>
          <Field label="Client Phone">
            <input name="client_phone" type="tel" defaultValue={initialData?.client_phone ?? ''} placeholder="+1 (212) 000-0000" />
          </Field>
          <Field label="Company">
            <input name="client_company" type="text" defaultValue={initialData?.client_company ?? ''} placeholder="Company name" />
          </Field>
        </div>
      </Section>

      {/* Logistics */}
      <Section title="Logistics">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Date">
            <input name="date" type="date" defaultValue={initialData?.date ?? ''} />
          </Field>
          <Field label="Headcount">
            <input name="headcount" type="number" defaultValue={initialData?.headcount ?? ''} placeholder="Guest count" min={0} />
          </Field>
          <Field label="Start Time">
            <input name="start_time" type="time" defaultValue={initialData?.start_time ?? ''} />
          </Field>
          <Field label="End Time">
            <input name="end_time" type="time" defaultValue={initialData?.end_time ?? ''} />
          </Field>
          <Field label="Venue">
            <input name="venue" type="text" defaultValue={initialData?.venue ?? ''} placeholder="Venue name" />
          </Field>
          <Field label="Address">
            <input name="address" type="text" defaultValue={initialData?.address ?? ''} placeholder="Full address" />
          </Field>
        </div>
      </Section>

      {/* Financials */}
      <Section title="Financials">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Total Budget ($)">
            <input name="budget" type="number" defaultValue={initialData?.budget ?? ''} placeholder="0.00" min={0} step="0.01" />
          </Field>
          <Field label="Deposit Amount ($)">
            <input name="deposit_amount" type="number" defaultValue={initialData?.deposit_amount ?? ''} placeholder="0.00" min={0} step="0.01" />
          </Field>
          <Field label="Stripe Payment Link (auto-generated or override)">
            <input name="stripe_payment_link" type="url" defaultValue={initialData?.stripe_payment_link ?? ''} placeholder="https://buy.stripe.com/…" />
          </Field>
          <Field label="Deposit Paid">
            <div className="flex items-center gap-3 pt-1">
              <input
                type="checkbox"
                id="deposit_paid"
                checked={depositPaid}
                onChange={(e) => setDepositPaid(e.target.checked)}
                style={{ width: '18px', height: '18px' }}
              />
              <label htmlFor="deposit_paid" className="text-sm text-off-white cursor-pointer">
                Mark deposit as paid
              </label>
            </div>
          </Field>
        </div>
      </Section>

      {/* Equipment */}
      <Section title="Equipment">
        <div className="space-y-2">
          {equipment.map((row, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={row.item}
                  onChange={(e) => {
                    updateEquipment(i, 'item', e.target.value)
                    setAutocompleteFor(i)
                    setAutocompleteQuery(e.target.value)
                  }}
                  onBlur={() => setTimeout(() => setAutocompleteFor(null), 150)}
                  onFocus={() => {
                    setAutocompleteFor(i)
                    setAutocompleteQuery(row.item)
                  }}
                  placeholder="Item name"
                />
                {autocompleteFor === i && filteredPresets.length > 0 && (
                  <div
                    className="absolute z-10 left-0 right-0 top-full mt-1 rounded-md overflow-hidden shadow-xl"
                    style={{ backgroundColor: '#1C1C1C', border: '1px solid #2A2A2A' }}
                  >
                    {filteredPresets.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        className="w-full text-left px-3 py-2 text-sm text-off-white hover:bg-white/10 transition-colors"
                        onMouseDown={() => {
                          updateEquipment(i, 'item', preset)
                          setAutocompleteFor(null)
                        }}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div style={{ width: '80px' }}>
                <input
                  type="number"
                  value={row.qty}
                  min={1}
                  onChange={(e) => updateEquipment(i, 'qty', parseInt(e.target.value) || 1)}
                  placeholder="Qty"
                />
              </div>
              <button
                type="button"
                onClick={() => removeEquipment(i)}
                className="text-muted hover:text-red-400 transition-colors text-lg leading-none shrink-0"
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addEquipment}
          className="mt-3 text-sm text-gold hover:text-gold-light transition-colors"
        >
          + Add equipment item
        </button>
      </Section>

      {/* Tasks */}
      <Section title="Tasks">
        <div className="space-y-2">
          {tasks.map((task, i) => (
            <div key={i} className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={task.done}
                onChange={(e) => updateTask(i, 'done', e.target.checked)}
                style={{ width: '16px', height: '16px', flexShrink: 0 }}
              />
              <div className="flex-1">
                <input
                  type="text"
                  value={task.title}
                  onChange={(e) => updateTask(i, 'title', e.target.value)}
                  placeholder="Task description"
                />
              </div>
              <div style={{ width: '160px' }}>
                <input
                  type="date"
                  value={task.due_date}
                  onChange={(e) => updateTask(i, 'due_date', e.target.value)}
                />
              </div>
              <button
                type="button"
                onClick={() => removeTask(i)}
                className="text-muted hover:text-red-400 transition-colors text-lg leading-none shrink-0"
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addTask}
          className="mt-3 text-sm text-gold hover:text-gold-light transition-colors"
        >
          + Add task
        </button>
      </Section>

      {/* Notes */}
      <Section title="Notes / What's Included">
        <textarea
          name="notes"
          defaultValue={initialData?.notes ?? ''}
          placeholder="Event notes, included services, special requirements…"
          rows={5}
          style={{ resize: 'vertical' }}
        />
      </Section>

      {error && (
        <div className="rounded-lg px-4 py-3 text-sm text-red-400" style={{ backgroundColor: '#1a0e0e', border: '1px solid #3d1515' }}>
          {error}
        </div>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="px-6 py-2.5 rounded-md text-sm font-semibold transition-colors"
          style={{ backgroundColor: isPending ? '#8a6e2a' : '#C9A44A', color: '#0C0C0C' }}
        >
          {isPending ? 'Saving…' : submitLabel}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="px-6 py-2.5 rounded-md text-sm font-medium transition-colors"
          style={{ backgroundColor: '#1C1C1C', color: '#9A9490', border: '1px solid #2A2A2A' }}
        >
          Cancel
        </button>
      </div>
    </form>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-serif text-off-white text-lg mb-4 pb-2" style={{ borderBottom: '1px solid #2A2A2A' }}>
        {title}
      </h3>
      {children}
    </div>
  )
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs text-muted mb-1.5 uppercase tracking-wider font-medium">
        {label}{required && <span className="text-gold ml-1">*</span>}
      </label>
      {children}
    </div>
  )
}
