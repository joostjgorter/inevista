import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export const metadata = { title: 'Terms of Service' }

export default function TermsPage() {
  return (
    <div className="max-w-2xl mx-auto px-5 py-12">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8">
        <ArrowLeft className="h-4 w-4" />
        Back to home
      </Link>
      <h1 className="text-3xl font-bold mb-2">Terms of Service</h1>
      <p className="text-muted-foreground mb-8">Last updated: March 2026</p>

      <div className="space-y-6 text-foreground">
        <section>
          <h2 className="text-lg font-semibold mb-2">1. Not medical advice</h2>
          <p className="text-muted-foreground leading-relaxed">
            Ostrava is a peer-support platform. Nothing on this platform constitutes medical advice,
            diagnosis, or treatment. Always consult your healthcare provider before making changes to
            your diabetes management.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2">2. Community conduct</h2>
          <p className="text-muted-foreground leading-relaxed">
            Be kind, supportive, and honest. Do not share content that could harm other users. Do
            not impersonate medical professionals or give specific dosing advice to others.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2">3. Your content</h2>
          <p className="text-muted-foreground leading-relaxed">
            You own your content. By posting on Ostrava, you grant us a limited license to display
            it to the audience you choose. You can delete your content at any time.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2">4. Limitation of liability</h2>
          <p className="text-muted-foreground leading-relaxed">
            Ostrava is provided as-is. We are not liable for any health outcomes, decisions, or
            actions taken based on content shared on the platform.
          </p>
        </section>
        <p className="text-sm text-muted-foreground">
          Full legal terms coming soon. Questions? Email <a href="mailto:hello@ostrava.app" className="text-primary hover:underline">hello@ostrava.app</a>
        </p>
      </div>
    </div>
  )
}
