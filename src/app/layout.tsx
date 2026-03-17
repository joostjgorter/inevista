import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import { Toaster } from 'sonner'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Ostrava — T1D Community',
    template: '%s | Ostrava',
  },
  description:
    'A privacy-first social app for people with Type 1 Diabetes. Log moments, learn from the community, and feel less alone.',
  keywords: ['Type 1 Diabetes', 'T1D', 'community', 'glucose', 'diabetes management', 'social'],
  authors: [{ name: 'Ostrava' }],
  metadataBase: new URL('https://ostrava.app'),
  openGraph: {
    title: 'Ostrava — T1D Community',
    description: 'A privacy-first social app for people with Type 1 Diabetes.',
    type: 'website',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#0369a1',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-background">
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            classNames: {
              toast: 'rounded-xl border border-border shadow-lg font-medium',
            },
          }}
        />
      </body>
    </html>
  )
}
