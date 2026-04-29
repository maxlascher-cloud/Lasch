'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  updateEventStatus,
  toggleTask,
  toggleEquipment,
  generateProposal,
  deleteEvent,
} from '@/lib/actions'
import { EventStatus, STATUS_LABELS } from '@/types'

const ALL_STATUSES: EventStatus[] = [
  'inquiry',
  'proposal_sent',
  'deposit_paid',
  'confirmed',
  'completed',
  'cancelled',
]

interface Props {
  event: {
    id: string
    status: string
    stripe_payment_link: string | null
    deposit_paid: boolean
    deposit_amount: number | null
  }
  equipment: { id: string; item: string; qty: number; checked: boolean }[]
  tasks: { id: string; title: string; due_date: string | null; done: boolean }[]
  proposals: { id: string; created_at: string; viewed_at: string | null }[]
}

function formatDate(d: string | null) {
  if (!d) return ''
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function EventDetailClient({ event, equipment, tasks, proposals }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [taskStates, setTaskStates] = useState<Record<string, boolean>>(
    Object.fromEntries(tasks.map((t) => [t.id, t.done]))
  )
  const [equipmentStates, setEquipmentStates] = useState<Record<string, boolean>>(
    Object.fromEntries(equipment.map((e) => [e.id, e.checked]))
  )
  const [copied, setCopied] = useState<string | null>(null)
  const [generating, setGenerating] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : process.env.NEXT_PUBLIC_BASE_URL ?? ''

  async function handleStatusChange(newStatus: string) {
    startTransition(async () => {
      await updateEventStatus(event.id, newStatus)
      router.refresh()
    })
  }

  async function handleTaskToggle(taskId: string) {
    const newDone = !taskStates[taskId]
    setTaskStates((prev) => ({ ...prev, [taskId]: newDone }))
    await toggleTask(taskId, newDone)
  }

  async function handleEquipmentToggle(eqId: string) {
    const newChecked = !equipmentStates[eqId]
    setEquipmentStates((prev) => ({ ...prev, [eqId]: newChecked }))
    await toggleEquipment(eqId, newChecked)
  }

  async function handleGenerateProposal() {
    setGenerating(true)
    const result = await generateProposal(event.id)
    setGenerating(false)
    if (result.proposalId) {
      const url = `${baseUrl}/proposal/${result.proposalId}`
      await navigator.clipboard.writeText(url)
      setCopied('proposal')
      setTimeout(() => setCopied(null), 3000)
      router.refresh()
    }
  }

  async function handleCopyPaymentLink() {
    if (!event.stripe_payment_link) return
    await navigator.clipboard.writeText(event.stripe_payment_link)
    setCopied('payment')
    setTimeout(() => setCopied(null), 3000)
  }

  async function handleDelete() {
    if (!deleteConfirm) {
      setDeleteConfirm(true)
      return
    }
    startTransition(async () => {
      await deleteEvent(event.id)
      router.push('/events')
    })
  }

  const today = new Date().toISOString().split('T')[0]
  const doneTasks = tasks.filter((t) => taskStates[t.id]).length
  const checkedEquipment = equipment.filter((e) => equipmentStates[e.id]).length

  return (
    <div className="space-y-5">
      {/* Status + Actions bar */}
      <div
        className="rounded-xl p-4 flex flex-wrap items-center gap-4"
        style={{ backgroundColor: '#141414', border: '1px solid #2A2A2A' }}
      >
        <div className="flex items-center gap-3 flex-1">
          <span className="text-xs text-muted uppercase tracking-wider">Status</span>
          <select
            value={event.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            disabled={isPending}
            className="text-sm py-1 px-2 rounded-md"
            style={{ backgroundColor: '#1C1C1C', border: '1px solid #2A2A2A', color: '#EDE9E3', width: 'auto' }}
          >
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleGenerateProposal}
            disabled={generating}
            className="px-4 py-1.5 rounded-md text-sm font-medium transition-colors"
            style={{ backgroundColor: '#C9A44A20', color: '#C9A44A', border: '1px solid #C9A44A40' }}
          >
            {generating ? 'Generating…' : copied === 'proposal' ? 'Copied! ✓' : '+ Generate Proposal'}
          </button>

          {event.stripe_payment_link && (
            <button
              onClick={handleCopyPaymentLink}
              className="px-4 py-1.5 rounded-md text-sm font-medium transition-colors"
              style={{ backgroundColor: '#1C1C1C', color: '#9A9490', border: '1px solid #2A2A2A' }}
            >
              {copied === 'payment' ? 'Copied! ✓' : 'Copy Payment Link'}
            </button>
          )}

          <button
            onClick={handleDelete}
            className="px-4 py-1.5 rounded-md text-sm font-medium transition-colors"
            style={
              deleteConfirm
                ? { backgroundColor: '#3d1515', color: '#f87171', border: '1px solid #5a1f1f' }
                : { backgroundColor: '#1C1C1C', color: '#9A9490', border: '1px solid #2A2A2A' }
            }
          >
            {deleteConfirm ? 'Confirm Delete' : 'Delete'}
          </button>
          {deleteConfirm && (
            <button
              onClick={() => setDeleteConfirm(false)}
              className="px-4 py-1.5 rounded-md text-sm text-muted hover:text-off-white transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* Proposals */}
      {proposals.length > 0 && (
        <div
          className="rounded-xl p-4"
          style={{ backgroundColor: '#141414', border: '1px solid #2A2A2A' }}
        >
          <h3 className="font-serif text-off-white text-sm mb-3">Sent Proposals</h3>
          <div className="space-y-2">
            {proposals.map((p) => {
              const url = `${baseUrl}/proposal/${p.id}`
              return (
                <div key={p.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-gold hover:text-gold-light font-mono transition-colors"
                    >
                      /proposal/{p.id.slice(0, 8)}…
                    </a>
                    {p.viewed_at ? (
                      <span className="text-xs text-emerald-400">Viewed</span>
                    ) : (
                      <span className="text-xs text-muted">Not viewed</span>
                    )}
                  </div>
                  <button
                    onClick={async () => {
                      await navigator.clipboard.writeText(url)
                      setCopied(p.id)
                      setTimeout(() => setCopied(null), 2000)
                    }}
                    className="text-xs text-muted hover:text-off-white transition-colors"
                  >
                    {copied === p.id ? 'Copied!' : 'Copy link'}
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Tasks + Equipment side by side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Tasks */}
        <div
          className="rounded-xl p-5"
          style={{ backgroundColor: '#141414', border: '1px solid #2A2A2A' }}
        >
          <div className="flex items-center justify-between mb-4 pb-3" style={{ borderBottom: '1px solid #2A2A2A' }}>
            <h3 className="font-serif text-off-white text-base">Tasks</h3>
            <span className="text-xs text-muted">{doneTasks}/{tasks.length} done</span>
          </div>

          {tasks.length === 0 ? (
            <p className="text-muted text-sm">No tasks.</p>
          ) : (
            <div className="space-y-2">
              {tasks.map((task) => {
                const isOverdue = task.due_date && task.due_date < today && !taskStates[task.id]
                return (
                  <div
                    key={task.id}
                    className="flex items-start gap-3 cursor-pointer group"
                    onClick={() => handleTaskToggle(task.id)}
                  >
                    <input
                      type="checkbox"
                      checked={taskStates[task.id]}
                      readOnly
                      className="mt-0.5 shrink-0 cursor-pointer"
                    />
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm transition-colors ${
                          taskStates[task.id]
                            ? 'line-through text-muted'
                            : 'text-off-white group-hover:text-gold'
                        }`}
                      >
                        {task.title}
                      </p>
                      {task.due_date && (
                        <p className={`text-xs mt-0.5 ${isOverdue ? 'text-red-400' : 'text-muted'}`}>
                          {isOverdue ? '⚠ Overdue · ' : ''}Due {formatDate(task.due_date)}
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Equipment */}
        <div
          className="rounded-xl p-5"
          style={{ backgroundColor: '#141414', border: '1px solid #2A2A2A' }}
        >
          <div className="flex items-center justify-between mb-4 pb-3" style={{ borderBottom: '1px solid #2A2A2A' }}>
            <h3 className="font-serif text-off-white text-base">Equipment</h3>
            <span className="text-xs text-muted">{checkedEquipment}/{equipment.length} checked</span>
          </div>

          {equipment.length === 0 ? (
            <p className="text-muted text-sm">No equipment listed.</p>
          ) : (
            <div className="space-y-2">
              {equipment.map((eq) => (
                <div
                  key={eq.id}
                  className="flex items-center gap-3 cursor-pointer group"
                  onClick={() => handleEquipmentToggle(eq.id)}
                >
                  <input
                    type="checkbox"
                    checked={equipmentStates[eq.id]}
                    readOnly
                    className="shrink-0 cursor-pointer"
                  />
                  <span
                    className={`text-sm flex-1 transition-colors ${
                      equipmentStates[eq.id]
                        ? 'line-through text-muted'
                        : 'text-off-white group-hover:text-gold'
                    }`}
                  >
                    {eq.item}
                    {eq.qty > 1 && (
                      <span className="text-muted ml-2">×{eq.qty}</span>
                    )}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
