'use client'

import { useState, useEffect } from 'react'
import { Shield, Globe, Lock, Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { MedicalDisclaimer } from '@/components/common/medical-disclaimer'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/lib/types'
import { toast } from 'sonner'

export default function PrivacySettingsPage() {
  const supabase = createClient()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isPublic, setIsPublic] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single<Profile>()
      if (data) {
        setProfile(data)
        setIsPublic(data.account_visibility === 'public')
      }
    }
    load()
  }, [])

  const handleVisibilityChange = async (checked: boolean) => {
    if (!profile) return
    setIsPublic(checked)
    setIsSaving(true)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ account_visibility: checked ? 'public' : 'private' })
        .eq('id', profile.id)
      if (error) throw error
      toast.success(checked ? 'Account is now public' : 'Account is now private')
    } catch {
      toast.error('Could not update privacy settings')
      setIsPublic(!checked)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="feed-container py-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold">Privacy settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Control who can see your profile and content
        </p>
      </div>

      {/* Account visibility */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
        <div className="flex items-start gap-3">
          <Shield className="h-5 w-5 text-primary mt-0.5" />
          <div>
            <h2 className="font-semibold text-sm">Account visibility</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Controls whether your profile is discoverable by others
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between p-3 rounded-xl bg-muted/50">
          <div className="flex items-center gap-3">
            {isPublic ? (
              <Globe className="h-5 w-5 text-primary" />
            ) : (
              <Lock className="h-5 w-5 text-muted-foreground" />
            )}
            <div>
              <p className="text-sm font-medium">{isPublic ? 'Public profile' : 'Private profile'}</p>
              <p className="text-xs text-muted-foreground">
                {isPublic
                  ? 'Anyone in Ostrava can find and view your profile'
                  : 'Only people you approve can see your profile'}
              </p>
            </div>
          </div>
          <Switch
            checked={isPublic}
            onCheckedChange={handleVisibilityChange}
            disabled={isSaving}
          />
        </div>
      </div>

      {/* Per-post privacy reminder */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <div className="flex items-start gap-3">
          <Eye className="h-5 w-5 text-primary mt-0.5" />
          <div>
            <h2 className="font-semibold text-sm">Post-level privacy</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Every Moment has its own privacy setting — you choose who sees it when you post.
            </p>
          </div>
        </div>
        <div className="space-y-2 text-xs text-muted-foreground">
          <div className="flex gap-2">
            <span>🔒</span>
            <span><strong className="text-foreground">Private</strong> — only you can see it</span>
          </div>
          <div className="flex gap-2">
            <span>👥</span>
            <span><strong className="text-foreground">Friends</strong> — people who follow you</span>
          </div>
          <div className="flex gap-2">
            <span>🌍</span>
            <span><strong className="text-foreground">Community</strong> — everyone in Ostrava</span>
          </div>
        </div>
      </div>

      {/* What we don't collect */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <div className="flex items-start gap-3">
          <EyeOff className="h-5 w-5 text-primary mt-0.5" />
          <div>
            <h2 className="font-semibold text-sm">What Ostrava doesn't collect</h2>
          </div>
        </div>
        <ul className="space-y-1.5 text-xs text-muted-foreground">
          {[
            'Your location or GPS data',
            'Your exact date of birth',
            'Advertising profiles or tracking IDs',
            'Your browsing history outside Ostrava',
            'Any data sold to third parties',
          ].map((item) => (
            <li key={item} className="flex gap-2">
              <span className="text-emerald-600">✓</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <MedicalDisclaimer />

      <div className="text-center text-xs text-muted-foreground space-y-1">
        <p>Read our full <a href="/privacy" className="text-primary hover:underline">Privacy Policy</a></p>
        <p>Questions? Contact <a href="mailto:privacy@ostrava.app" className="text-primary hover:underline">privacy@ostrava.app</a></p>
      </div>
    </div>
  )
}
