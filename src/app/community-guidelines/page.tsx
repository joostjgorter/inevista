import Link from 'next/link'
import { ArrowLeft, Heart, Shield, MessageCircle, AlertTriangle } from 'lucide-react'

export const metadata = { title: 'Community Guidelines' }

const guidelines = [
  {
    icon: Heart,
    color: 'text-pink-500',
    title: 'Lead with empathy',
    body: 'Living with T1D is hard. Treat every post as written by someone having a tough day. Support, don't judge.',
  },
  {
    icon: Shield,
    color: 'text-primary',
    title: 'No medical advice',
    body: 'You can share what works for you — your personal experience. But never tell another person what dose to take or what treatment to change.',
  },
  {
    icon: MessageCircle,
    color: 'text-emerald-500',
    title: 'Be honest, not performative',
    body: 'Share real moments, including the hard ones. This community grows stronger when people share failures alongside wins.',
  },
  {
    icon: AlertTriangle,
    color: 'text-amber-500',
    title: 'No misinformation',
    body: 'Don\'t spread debunked T1D "cures" or dangerous alternative treatments. If you\'re unsure, add a disclaimer.',
  },
]

export default function CommunityGuidelinesPage() {
  return (
    <div className="max-w-2xl mx-auto px-5 py-12">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8">
        <ArrowLeft className="h-4 w-4" />
        Back to home
      </Link>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Community Guidelines</h1>
        <p className="text-muted-foreground">
          Ostrava is built on one principle: people with T1D deserve a safe place to be honest about
          their experience without fear of judgment.
        </p>
      </div>

      <div className="space-y-5">
        {guidelines.map(({ icon: Icon, color, title, body }) => (
          <div key={title} className="flex gap-4 rounded-2xl border border-border p-5">
            <Icon className={`h-6 w-6 shrink-0 mt-0.5 ${color}`} />
            <div>
              <h2 className="font-semibold mb-1">{title}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-xl border border-border bg-muted/30 p-5 text-sm text-muted-foreground">
        <p>
          Violating these guidelines may result in content removal. Repeated violations may result
          in account suspension. Report content using the report button on any post.
        </p>
        <p className="mt-2">
          Questions? <a href="mailto:community@ostrava.app" className="text-primary hover:underline">community@ostrava.app</a>
        </p>
      </div>
    </div>
  )
}
