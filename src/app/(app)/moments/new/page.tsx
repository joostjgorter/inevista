import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { MomentForm } from '@/components/moments/moment-form'

export const metadata = { title: 'Log a Moment' }

export default async function NewMomentPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  return (
    <div className="feed-container py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Log a Moment</h1>
        <p className="text-sm text-muted-foreground mt-1">
          What's happening in your T1D world right now?
        </p>
      </div>
      <MomentForm userId={user.id} />
    </div>
  )
}
