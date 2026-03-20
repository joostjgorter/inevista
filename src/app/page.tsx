import Link from 'next/link'
import { ArrowRight, Shield, Heart, Users, Zap, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { MedicalDisclaimer } from '@/components/common/medical-disclaimer'

const features = [
  {
    icon: '📓',
    title: 'Log your Moments',
    description:
      'Capture meals, hypos, exercise, stress, wins — whatever shapes your day with T1D.',
  },
  {
    icon: '🤝',
    title: 'Learn from the community',
    description:
      'See how others handle the same challenges. Find patterns. Feel less alone.',
  },
  {
    icon: '🔒',
    title: 'Privacy by design',
    description:
      'You control who sees what. No ads, no trackers. Your health data stays yours.',
  },
  {
    icon: '🏆',
    title: 'Celebrate wins',
    description: 'Finally a place where a 5.4 after pizza gets the recognition it deserves.',
  },
]

const categories = [
  { icon: '🍽️', label: 'Meal' },
  { icon: '🏃', label: 'Exercise' },
  { icon: '📉', label: 'Hypo' },
  { icon: '📈', label: 'Hyper' },
  { icon: '🌙', label: 'Night' },
  { icon: '✈️', label: 'Travel' },
  { icon: '🏆', label: 'Win' },
  { icon: '💬', label: 'Question' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto flex items-center justify-between px-5 py-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">🩸</span>
            <span className="text-xl font-bold text-primary tracking-tight">Ostrava</span>
          </Link>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/login">Log in</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/signup">
                Join free
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden px-5 py-20 text-center max-w-3xl mx-auto">
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-primary/5 to-transparent rounded-3xl" />

          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm text-primary font-medium mb-6">
            <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            Private beta — join the founding community
          </div>

          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground mb-5 leading-tight">
            T1D is a 24/7 job.
            <br />
            <span className="text-primary">You deserve a community</span>
            <br />
            that gets it.
          </h1>

          <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto leading-relaxed">
            Ostrava is where people with Type 1 Diabetes log real moments, share hard-won lessons,
            and support each other — without the noise and without giving up their data.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button size="lg" asChild className="w-full sm:w-auto">
              <Link href="/signup">
                Start logging free
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild className="w-full sm:w-auto">
              <Link href="/login">I already have an account</Link>
            </Button>
          </div>

          <p className="mt-4 text-xs text-muted-foreground">
            No credit card. No ads. No location tracking.
          </p>
        </section>

        {/* Moment categories */}
        <section className="py-12 px-5 max-w-3xl mx-auto">
          <p className="text-center text-sm font-medium text-muted-foreground uppercase tracking-wide mb-6">
            Log any moment that shapes your day
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map(({ icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium shadow-sm"
              >
                <span>{icon}</span>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section className="py-16 px-5 max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-10">
            Built for the T1D lifestyle
          </h2>
          <div className="grid sm:grid-cols-2 gap-5">
            {features.map(({ icon, title, description }) => (
              <div
                key={title}
                className="rounded-2xl border border-border bg-card p-6 space-y-3 hover:shadow-md transition-shadow"
              >
                <span className="text-3xl">{icon}</span>
                <h3 className="font-semibold text-base">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Privacy commitment */}
        <section className="py-16 px-5 bg-primary/5 rounded-3xl mx-4 mb-12">
          <div className="max-w-2xl mx-auto text-center space-y-4">
            <Shield className="h-10 w-10 text-primary mx-auto" />
            <h2 className="text-2xl font-bold">Privacy is not a feature. It's a foundation.</h2>
            <p className="text-muted-foreground leading-relaxed">
              Health data is deeply personal. Ostrava was designed from day one to collect only
              what you choose to share, show it only to who you decide, and never sell it to
              anyone.
            </p>
            <ul className="flex flex-col sm:flex-row flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
              {[
                'No ads, ever',
                'No location data',
                'Export your data anytime',
                'Delete everything in one click',
                'No third-party data brokers',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2 text-muted-foreground">
                  <CheckCircle className="h-4 w-4 text-primary shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 px-5 text-center max-w-xl mx-auto">
          <div className="flex items-center justify-center gap-2 text-3xl mb-4">
            <span>🩸</span>
            <Heart className="h-7 w-7 text-primary" />
            <Users className="h-7 w-7 text-primary" />
          </div>
          <h2 className="text-3xl font-bold mb-4">You are not alone in this.</h2>
          <p className="text-muted-foreground mb-8">
            Join the community where your experiences matter, your data stays private, and you
            might just learn something that changes tomorrow's numbers.
          </p>
          <Button size="lg" asChild className="w-full sm:w-auto">
            <Link href="/signup">
              Join Ostrava free
              <Zap className="h-5 w-5" />
            </Link>
          </Button>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-5">
        <div className="max-w-3xl mx-auto space-y-4">
          <MedicalDisclaimer />
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
            <span className="font-semibold text-sm">🩸 Ostrava</span>
            <div className="flex gap-4">
              <Link href="/privacy" className="hover:text-foreground">Privacy</Link>
              <Link href="/terms" className="hover:text-foreground">Terms</Link>
              <Link href="/community-guidelines" className="hover:text-foreground">Community</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
