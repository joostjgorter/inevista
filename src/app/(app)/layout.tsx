import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { TopNav } from '@/components/layout/top-nav'
import { BottomNav } from '@/components/layout/bottom-nav'
import type { Profile } from '@/lib/types'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', user.id)
    .single<Profile>()

  // If user has no profile yet (fresh signup), redirect to onboarding
  if (!profile) redirect('/onboarding')

  return (
    <div className="min-h-screen bg-background pb-24">
      <TopNav profile={profile} />
      <main>{children}</main>
      <BottomNav />
    </div>
  )
}
