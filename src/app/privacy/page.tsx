import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export const metadata = { title: 'Privacy Policy' }

export default function PrivacyPage() {
  return (
    <div className="max-w-2xl mx-auto px-5 py-12">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8">
        <ArrowLeft className="h-4 w-4" />
        Back to home
      </Link>
      <h1 className="text-3xl font-bold mb-2">Privacy Policy</h1>
      <p className="text-muted-foreground mb-8">Last updated: March 2026</p>

      <div className="prose prose-sm max-w-none space-y-6 text-foreground">
        <section>
          <h2 className="text-lg font-semibold mb-2">1. Who we are</h2>
          <p className="text-muted-foreground leading-relaxed">
            Ostrava is a peer-support and lifestyle platform for people with Type 1 Diabetes. We are
            not a medical device and do not provide medical advice.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">2. What we collect</h2>
          <p className="text-muted-foreground leading-relaxed">
            We collect only information you voluntarily provide: your email address, display name,
            username, and any health-related information you choose to add to your profile or
            Moments. All health fields are optional.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">3. What we don't collect</h2>
          <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
            <li>Location or GPS data</li>
            <li>Advertising or tracking identifiers</li>
            <li>Browsing history outside Ostrava</li>
            <li>Precise date of birth</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">4. How we use your data</h2>
          <p className="text-muted-foreground leading-relaxed">
            Your data is used solely to provide the Ostrava service — showing your profile,
            displaying your Moments to the audience you choose, and providing community features. We
            do not sell your data to third parties.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">5. Your rights</h2>
          <p className="text-muted-foreground leading-relaxed">
            You can export all your data at any time from Account Settings. You can delete individual
            Moments at any time. You can deactivate your account, which hides your profile. For full
            deletion, contact us at privacy@ostrava.app.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-2">6. Contact</h2>
          <p className="text-muted-foreground leading-relaxed">
            Questions about privacy? Email <a href="mailto:privacy@ostrava.app" className="text-primary hover:underline">privacy@ostrava.app</a>
          </p>
        </section>

        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <strong>Medical disclaimer:</strong> Ostrava is a peer-support and lifestyle platform for
          people with Type 1 Diabetes. It does not provide medical advice and is not a medical
          device. Always consult your healthcare team for medical decisions.
        </div>
      </div>
    </div>
  )
}
