import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'

export async function POST(request: NextRequest) {
  const stripeKey = process.env.STRIPE_SECRET_KEY
  if (!stripeKey) {
    return NextResponse.json({ error: 'Stripe not configured' }, { status: 500 })
  }

  const stripe = new Stripe(stripeKey)

  try {
    const body = await request.json()
    const { amount, eventTitle, eventId } = body as {
      amount: number
      eventTitle: string
      eventId: string
    }

    if (!amount || amount < 50) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 })
    }

    if (!eventTitle) {
      return NextResponse.json({ error: 'Event title is required' }, { status: 400 })
    }

    const price = await stripe.prices.create({
      currency: 'usd',
      unit_amount: amount,
      product_data: {
        name: `Deposit — ${eventTitle}`,
        metadata: { event_id: eventId },
      },
    })

    const paymentLink = await stripe.paymentLinks.create({
      line_items: [{ price: price.id, quantity: 1 }],
      metadata: { event_id: eventId },
      after_completion: {
        type: 'hosted_confirmation',
        hosted_confirmation: {
          custom_message: 'Thank you! Your deposit has been received. We will be in touch to confirm your event details.',
        },
      },
    })

    return NextResponse.json({ url: paymentLink.url, id: paymentLink.id })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
