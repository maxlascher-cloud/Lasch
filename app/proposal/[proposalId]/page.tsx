import { createServiceClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { Event } from '@/types'

function formatCurrency(n: number | null) {
  if (!n) return '—'
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

function formatDate(d: string | null) {
  if (!d) return '—'
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatTime(t: string | null) {
  if (!t) return null
  const [h, m] = t.split(':')
  const d = new Date()
  d.setHours(parseInt(h), parseInt(m))
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

export default async function ProposalPage({ params }: { params: { proposalId: string } }) {
  const supabase = createServiceClient()

  const { data: proposal } = await supabase
    .from('proposals')
    .select('*, events(*)')
    .eq('id', params.proposalId)
    .single()

  if (!proposal || !proposal.events) notFound()

  const event = proposal.events as unknown as Event

  // Mark viewed on first load
  if (!proposal.viewed_at) {
    await supabase
      .from('proposals')
      .update({ viewed_at: new Date().toISOString() })
      .eq('id', params.proposalId)
  }

  const { data: equipment } = await supabase
    .from('equipment')
    .select('*')
    .eq('event_id', event.id)
    .order('item')

  const timeStr = formatTime(event.start_time)
  const endStr = formatTime(event.end_time)
  const timeDisplay = timeStr
    ? endStr ? `${timeStr} – ${endStr}` : timeStr
    : null

  return (
    <div style={{ backgroundColor: '#FAF9F7', minHeight: '100vh', fontFamily: "'DM Sans', sans-serif" }}>
      {/* Header */}
      <header
        style={{
          borderBottom: '1px solid #E5E1DB',
          padding: '2.5rem 0',
          textAlign: 'center',
          backgroundColor: '#FAF9F7',
        }}
      >
        <h1
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: '2rem',
            fontWeight: 600,
            color: '#1a1a1a',
            letterSpacing: '0.05em',
            margin: 0,
          }}
        >
          Lasch Hospitality
        </h1>
        <p
          style={{
            fontSize: '0.75rem',
            color: '#8a8580',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            marginTop: '0.4rem',
          }}
        >
          New York City · New Jersey · Miami · The Hamptons
        </p>
      </header>

      {/* Main content */}
      <main style={{ maxWidth: '700px', margin: '0 auto', padding: '3rem 1.5rem 5rem' }}>
        {/* Event Title */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <p style={{ fontSize: '0.7rem', color: '#9A9490', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
            Event Proposal
          </p>
          <h2
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: '2.5rem',
              fontWeight: 600,
              color: '#1a1a1a',
              lineHeight: 1.2,
              margin: 0,
            }}
          >
            {event.title}
          </h2>
          {event.client_name && (
            <p style={{ color: '#6b6763', marginTop: '0.75rem', fontSize: '1rem' }}>
              Prepared for {event.client_name}
            </p>
          )}
        </div>

        <Divider />

        {/* Event Details */}
        <section style={{ marginBottom: '2.5rem' }}>
          <SectionTitle>Event Details</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
            <DetailItem label="Date" value={formatDate(event.date)} />
            {timeDisplay && <DetailItem label="Time" value={timeDisplay} />}
            {event.venue && <DetailItem label="Venue" value={event.venue} />}
            {event.address && <DetailItem label="Address" value={event.address} />}
            {event.headcount && <DetailItem label="Guests" value={`${event.headcount} guests`} />}
            {event.type && <DetailItem label="Event Type" value={event.type} />}
          </div>
        </section>

        <Divider />

        {/* Investment */}
        <section style={{ marginBottom: '2.5rem', textAlign: 'center', padding: '2rem 0' }}>
          <SectionTitle>Investment</SectionTitle>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '4rem', flexWrap: 'wrap' }}>
            <div>
              <p style={{ fontSize: '0.7rem', color: '#9A9490', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                Total Budget
              </p>
              <p
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: '2.5rem',
                  fontWeight: 600,
                  color: '#C9A44A',
                  margin: 0,
                }}
              >
                {formatCurrency(event.budget)}
              </p>
            </div>
            {event.deposit_amount && (
              <div>
                <p style={{ fontSize: '0.7rem', color: '#9A9490', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                  Deposit to Confirm
                </p>
                <p
                  style={{
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontSize: '2.5rem',
                    fontWeight: 600,
                    color: '#1a1a1a',
                    margin: 0,
                  }}
                >
                  {formatCurrency(event.deposit_amount)}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Notes / What's Included */}
        {event.notes && (
          <>
            <Divider />
            <section style={{ marginBottom: '2.5rem' }}>
              <SectionTitle>What&apos;s Included</SectionTitle>
              <p
                style={{
                  color: '#4a4743',
                  lineHeight: 1.8,
                  fontSize: '0.95rem',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {event.notes}
              </p>
            </section>
          </>
        )}

        {/* Equipment */}
        {equipment && equipment.length > 0 && (
          <>
            <Divider />
            <section style={{ marginBottom: '2.5rem' }}>
              <SectionTitle>Equipment &amp; Setup</SectionTitle>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {equipment.map((eq) => (
                  <span
                    key={eq.id}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '0.35rem 0.85rem',
                      borderRadius: '999px',
                      fontSize: '0.8rem',
                      color: '#4a4743',
                      backgroundColor: '#EDE9E3',
                      border: '1px solid #E0DBD4',
                    }}
                  >
                    {eq.item}{eq.qty > 1 ? ` ×${eq.qty}` : ''}
                  </span>
                ))}
              </div>
            </section>
          </>
        )}

        {/* CTA */}
        {event.stripe_payment_link && (
          <>
            <Divider />
            <section style={{ textAlign: 'center', padding: '2.5rem 0' }}>
              <p style={{ color: '#6b6763', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
                Secure your date by paying the deposit below.
              </p>
              <a
                href={event.stripe_payment_link}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-block',
                  padding: '0.875rem 2.5rem',
                  backgroundColor: '#C9A44A',
                  color: '#ffffff',
                  fontFamily: "'DM Sans', sans-serif",
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  borderRadius: '6px',
                  textDecoration: 'none',
                  letterSpacing: '0.03em',
                }}
              >
                Pay Deposit to Confirm →
              </a>
            </section>
          </>
        )}
      </main>

      {/* Footer */}
      <footer
        style={{
          borderTop: '1px solid #E5E1DB',
          padding: '2rem',
          textAlign: 'center',
          color: '#9A9490',
          fontSize: '0.75rem',
          letterSpacing: '0.1em',
        }}
      >
        <p>LASCH HOSPITALITY · {new Date().getFullYear()}</p>
        <p style={{ marginTop: '0.25rem', opacity: 0.7 }}>
          New York City · New Jersey · Miami · The Hamptons
        </p>
      </footer>
    </div>
  )
}

function Divider() {
  return (
    <hr
      style={{
        border: 'none',
        borderTop: '1px solid #E5E1DB',
        margin: '0 0 2.5rem 0',
      }}
    />
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3
      style={{
        fontFamily: "'Playfair Display', Georgia, serif",
        fontSize: '1.1rem',
        fontWeight: 500,
        color: '#1a1a1a',
        marginBottom: '1.25rem',
        marginTop: 0,
      }}
    >
      {children}
    </h3>
  )
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p style={{ fontSize: '0.65rem', color: '#9A9490', letterSpacing: '0.15em', textTransform: 'uppercase', margin: 0 }}>
        {label}
      </p>
      <p style={{ color: '#2a2724', fontSize: '0.95rem', margin: '0.2rem 0 0 0', fontWeight: 500 }}>
        {value}
      </p>
    </div>
  )
}
