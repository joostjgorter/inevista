'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Download, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { createClient } from '@/lib/supabase/client'
import { profileSchema, type ProfileInput } from '@/lib/validations'
import type { Profile } from '@/lib/types'
import { toast } from 'sonner'

export default function AccountSettingsPage() {
  const router = useRouter()
  const supabase = createClient()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
  })

  useEffect(() => {
    const loadProfile = async () => {
      setIsLoading(true)
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single<Profile>()

      if (data) {
        setProfile(data)
        reset({
          display_name: data.display_name,
          username: data.username,
          bio: data.bio ?? '',
          insulin_method: data.insulin_method ?? undefined,
          cgm: data.cgm ?? undefined,
          years_with_t1d: data.years_with_t1d ?? undefined,
          country: data.country ?? '',
        })
      }
      setIsLoading(false)
    }
    loadProfile()
  }, [])

  const onSubmit = async (data: ProfileInput) => {
    if (!profile) return
    setIsSaving(true)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          display_name: data.display_name,
          username: data.username.toLowerCase(),
          bio: data.bio || null,
          insulin_method: data.insulin_method ?? null,
          cgm: data.cgm ?? null,
          years_with_t1d: data.years_with_t1d ?? null,
          country: data.country || null,
        })
        .eq('id', profile.id)

      if (error) {
        if (error.message.includes('unique')) {
          toast.error('That username is already taken')
        } else {
          throw error
        }
        return
      }

      toast.success('Profile updated!')
      router.refresh()
    } catch {
      toast.error('Could not save profile')
    } finally {
      setIsSaving(false)
    }
  }

  const handleExportData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const [profileRes, momentsRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('user_id', user.id).single(),
      supabase.from('moments').select('*').eq('user_id', user.id),
    ])

    const exportData = {
      exported_at: new Date().toISOString(),
      profile: profileRes.data,
      moments: momentsRes.data ?? [],
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ostrava-data-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Data exported!')
  }

  const handleDeactivate = async () => {
    if (!confirm('Are you sure you want to deactivate your account? You can reactivate it by logging back in.')) return
    // Soft delete: set account_visibility to private and clear personal data
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase
      .from('profiles')
      .update({ account_visibility: 'private', bio: null })
      .eq('user_id', user.id)

    await supabase.auth.signOut()
    router.push('/')
    toast.success('Account deactivated')
  }

  if (isLoading) {
    return (
      <div className="feed-container py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 w-40 bg-muted rounded" />
          <div className="h-11 bg-muted rounded-xl" />
          <div className="h-11 bg-muted rounded-xl" />
          <div className="h-24 bg-muted rounded-xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="feed-container py-6 space-y-8">
      <div>
        <h1 className="text-xl font-bold">Account settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Update your profile and personal details
        </p>
      </div>

      {/* Profile form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="display_name">Display name</Label>
          <Input id="display_name" {...register('display_name')} />
          {errors.display_name && <p className="text-xs text-destructive">{errors.display_name.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">@</span>
            <Input id="username" className="pl-7" {...register('username')} />
          </div>
          {errors.username && <p className="text-xs text-destructive">{errors.username.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="bio">Bio</Label>
          <Textarea id="bio" placeholder="Tell the community a bit about yourself…" {...register('bio')} />
          {errors.bio && <p className="text-xs text-destructive">{errors.bio.message}</p>}
        </div>

        <div className="space-y-2">
          <Label>Insulin method</Label>
          <Select
            defaultValue={profile?.insulin_method ?? undefined}
            onValueChange={(v) => setValue('insulin_method', v as 'MDI' | 'Pump')}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select method" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="MDI">MDI (Multiple daily injections)</SelectItem>
              <SelectItem value="Pump">Insulin pump</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>CGM user?</Label>
          <Select
            defaultValue={profile?.cgm == null ? undefined : String(profile.cgm)}
            onValueChange={(v) => setValue('cgm', v === 'true')}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select option" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="true">Yes, I use a CGM</SelectItem>
              <SelectItem value="false">No CGM</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="years_with_t1d">Years with T1D</Label>
          <Input
            id="years_with_t1d"
            type="number"
            min="0"
            max="100"
            placeholder="e.g. 12"
            {...register('years_with_t1d', { valueAsNumber: true })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="country">Country</Label>
          <Input id="country" placeholder="e.g. Netherlands" {...register('country')} />
        </div>

        <Button type="submit" className="w-full" loading={isSaving}>
          Save changes
        </Button>
      </form>

      {/* Data controls */}
      <div id="export" className="space-y-4 pt-4 border-t border-border">
        <h2 className="font-semibold">Your data</h2>

        <div className="rounded-xl border border-border p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium">Export my data</p>
              <p className="text-xs text-muted-foreground">Download all your profile and Moments as JSON</p>
            </div>
            <Button variant="outline" size="sm" onClick={handleExportData}>
              <Download className="h-4 w-4" />
              Export
            </Button>
          </div>
        </div>

        <div className="rounded-xl border border-destructive/30 p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-destructive">Deactivate account</p>
              <p className="text-xs text-muted-foreground">
                Your account will be hidden. You can reactivate by logging in again.
              </p>
            </div>
            <Button variant="destructive" size="sm" onClick={handleDeactivate}>
              <Trash2 className="h-4 w-4" />
              Deactivate
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
