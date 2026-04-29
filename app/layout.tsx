import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Lasch Hospitality — Event Portal',
  description: 'Internal event management portal for Lasch Hospitality',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}
