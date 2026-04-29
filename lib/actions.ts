'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

function parseEventFormData(formData: FormData) {
  const get = (key: string) => formData.get(key) as string | null

  return {
    title: get('title') ?? '',
    status: get('status') ?? 'inquiry',
    type: get('type') || null,
    client_name: get('client_name') || null,
    client_email: get('client_email') || null,
    client_phone: get('client_phone') || null,
    client_company: get('client_company') || null,
    date: get('date') || null,
    start_time: get('start_time') || null,
    end_time: get('end_time') || null,
    venue: get('venue') || null,
    address: get('address') || null,
    headcount: get('headcount') ? parseInt(get('headcount')!) : null,
    budget: get('budget') ? parseFloat(get('budget')!) : null,
    deposit_amount: get('deposit_amount') ? parseFloat(get('deposit_amount')!) : null,
    deposit_paid: get('deposit_paid') === 'true',
    stripe_payment_link: get('stripe_payment_link') || null,
    notes: get('notes') || null,
  }
}

async function maybeCreateStripePaymentLink(
  eventId: string,
  title: string,
  depositAmount: number | null,
  existingLink: string | null
) {
  if (!depositAmount || existingLink) return null

  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'
    const res = await fetch(`${baseUrl}/api/stripe/create-payment-link`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: Math.round(depositAmount * 100),
        eventTitle: title,
        eventId,
      }),
    })

    if (!res.ok) return null
    const data = await res.json()
    return data as { url: string; id: string }
  } catch {
    return null
  }
}

export async function createEvent(formData: FormData): Promise<{ error?: string; id?: string }> {
  const supabase = createClient()
  const fields = parseEventFormData(formData)
  const equipment = JSON.parse((formData.get('equipment') as string) ?? '[]')
  const tasks = JSON.parse((formData.get('tasks') as string) ?? '[]')

  const { data: event, error } = await supabase
    .from('events')
    .insert(fields)
    .select()
    .single()

  if (error || !event) {
    return { error: error?.message ?? 'Failed to create event' }
  }

  // Create Stripe payment link if needed
  if (fields.deposit_amount && !fields.stripe_payment_link) {
    const stripeResult = await maybeCreateStripePaymentLink(
      event.id,
      fields.title,
      fields.deposit_amount,
      null
    )
    if (stripeResult) {
      await supabase
        .from('events')
        .update({ stripe_payment_link: stripeResult.url, stripe_payment_link_id: stripeResult.id })
        .eq('id', event.id)
    }
  }

  // Insert equipment
  if (equipment.length > 0) {
    await supabase.from('equipment').insert(
      equipment
        .filter((e: { item: string }) => e.item?.trim())
        .map((e: { item: string; qty: number; checked: boolean }) => ({
          event_id: event.id,
          item: e.item,
          qty: e.qty || 1,
          checked: e.checked || false,
        }))
    )
  }

  // Insert tasks
  if (tasks.length > 0) {
    await supabase.from('tasks').insert(
      tasks
        .filter((t: { title: string }) => t.title?.trim())
        .map((t: { title: string; due_date: string; done: boolean }) => ({
          event_id: event.id,
          title: t.title,
          due_date: t.due_date || null,
          done: t.done || false,
        }))
    )
  }

  revalidatePath('/events')
  revalidatePath('/')
  return { id: event.id }
}

export async function updateEvent(
  eventId: string,
  formData: FormData
): Promise<{ error?: string; id?: string }> {
  const supabase = createClient()
  const fields = parseEventFormData(formData)
  const equipment = JSON.parse((formData.get('equipment') as string) ?? '[]')
  const tasks = JSON.parse((formData.get('tasks') as string) ?? '[]')

  const { data: existing } = await supabase
    .from('events')
    .select('stripe_payment_link, deposit_amount')
    .eq('id', eventId)
    .single()

  // Generate Stripe link if deposit added and no link exists
  let stripeUpdate: { stripe_payment_link?: string; stripe_payment_link_id?: string } = {}
  if (fields.deposit_amount && !fields.stripe_payment_link && !existing?.stripe_payment_link) {
    const stripeResult = await maybeCreateStripePaymentLink(
      eventId,
      fields.title,
      fields.deposit_amount,
      null
    )
    if (stripeResult) {
      stripeUpdate = { stripe_payment_link: stripeResult.url, stripe_payment_link_id: stripeResult.id }
    }
  }

  const { error } = await supabase
    .from('events')
    .update({ ...fields, ...stripeUpdate })
    .eq('id', eventId)

  if (error) {
    return { error: error.message }
  }

  // Replace equipment: delete all, re-insert
  await supabase.from('equipment').delete().eq('event_id', eventId)
  if (equipment.length > 0) {
    await supabase.from('equipment').insert(
      equipment
        .filter((e: { item: string }) => e.item?.trim())
        .map((e: { item: string; qty: number; checked: boolean }) => ({
          event_id: eventId,
          item: e.item,
          qty: e.qty || 1,
          checked: e.checked || false,
        }))
    )
  }

  // Replace tasks: delete all, re-insert
  await supabase.from('tasks').delete().eq('event_id', eventId)
  if (tasks.length > 0) {
    await supabase.from('tasks').insert(
      tasks
        .filter((t: { title: string }) => t.title?.trim())
        .map((t: { title: string; due_date: string; done: boolean }) => ({
          event_id: eventId,
          title: t.title,
          due_date: t.due_date || null,
          done: t.done || false,
        }))
    )
  }

  revalidatePath(`/events/${eventId}`)
  revalidatePath('/events')
  revalidatePath('/')
  return { id: eventId }
}

export async function deleteEvent(eventId: string): Promise<{ error?: string }> {
  const supabase = createClient()
  const { error } = await supabase.from('events').delete().eq('id', eventId)
  if (error) return { error: error.message }
  revalidatePath('/events')
  revalidatePath('/')
  return {}
}

export async function updateEventStatus(
  eventId: string,
  status: string
): Promise<{ error?: string }> {
  const supabase = createClient()
  const { error } = await supabase.from('events').update({ status }).eq('id', eventId)
  if (error) return { error: error.message }
  revalidatePath(`/events/${eventId}`)
  revalidatePath('/events')
  revalidatePath('/')
  return {}
}

export async function toggleTask(taskId: string, done: boolean): Promise<{ error?: string }> {
  const supabase = createClient()
  const { error } = await supabase.from('tasks').update({ done }).eq('id', taskId)
  if (error) return { error: error.message }
  revalidatePath('/events/[id]', 'page')
  return {}
}

export async function toggleEquipment(equipmentId: string, checked: boolean): Promise<{ error?: string }> {
  const supabase = createClient()
  const { error } = await supabase.from('equipment').update({ checked }).eq('id', equipmentId)
  if (error) return { error: error.message }
  revalidatePath('/events/[id]', 'page')
  return {}
}

export async function generateProposal(eventId: string): Promise<{ error?: string; proposalId?: string }> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('proposals')
    .insert({ event_id: eventId })
    .select()
    .single()

  if (error || !data) {
    return { error: error?.message ?? 'Failed to generate proposal' }
  }

  revalidatePath(`/events/${eventId}`)
  return { proposalId: data.id }
}
