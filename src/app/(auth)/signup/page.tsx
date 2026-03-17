'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MedicalDisclaimer } from '@/components/common/medical-disclaimer'
import { createClient } from '@/lib/supabase/client'
import { signUpSchema, type SignUpInput } from '@/lib/validations'
import { toast } from 'sonner'

export default function SignUpPage() {
  const router = useRouter()
  const supabase = createClient()
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
  })

  const onSubmit = async (data: SignUpInput) => {
    setIsLoading(true)
    try {
      // 1. Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
      })

      if (authError) {
        if (authError.message.includes('already registered')) {
          toast.error('An account with this email already exists')
        } else {
          toast.error(authError.message)
        }
        return
      }

      if (!authData.user) {
        toast.error('Sign up failed. Please try again.')
        return
      }

      // 2. Create profile
      const { error: profileError } = await supabase.from('profiles').insert({
        user_id: authData.user.id,
        display_name: data.display_name,
        username: data.username.toLowerCase(),
        account_visibility: 'public',
      })

      if (profileError) {
        if (profileError.message.includes('unique')) {
          toast.error('That username is already taken')
        } else {
          toast.error('Could not create profile. Please try again.')
        }
        return
      }

      toast.success('Welcome to Ostrava! 🎉')
      router.push('/home')
      router.refresh()
    } catch {
      toast.error('Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-sm space-y-8">
        {/* Logo */}
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <span className="text-3xl">🩸</span>
            <span className="text-2xl font-bold text-primary tracking-tight">Ostrava</span>
          </Link>
          <h1 className="text-2xl font-bold text-foreground">Join Ostrava</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Your T1D community is waiting
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="display_name">Display name</Label>
            <Input
              id="display_name"
              placeholder="Emma W."
              autoComplete="name"
              error={errors.display_name?.message}
              {...register('display_name')}
            />
            {errors.display_name && (
              <p className="text-xs text-destructive">{errors.display_name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                @
              </span>
              <Input
                id="username"
                placeholder="emmaw"
                className="pl-7"
                autoComplete="username"
                error={errors.username?.message}
                {...register('username')}
              />
            </div>
            {errors.username && (
              <p className="text-xs text-destructive">{errors.username.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              error={errors.email?.message}
              {...register('email')}
            />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="At least 8 characters"
              autoComplete="new-password"
              error={errors.password?.message}
              {...register('password')}
            />
            {errors.password && (
              <p className="text-xs text-destructive">{errors.password.message}</p>
            )}
          </div>

          {/* Consent — required for health data */}
          <div className="rounded-xl bg-muted p-4 space-y-3">
            <p className="text-xs text-muted-foreground leading-relaxed">
              Ostrava lets you log health-related information voluntarily. All health fields are
              optional and you control who sees them.
            </p>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 rounded border-border text-primary focus:ring-primary"
                {...register('consent')}
              />
              <span className="text-xs text-foreground leading-relaxed">
                I agree to Ostrava processing my voluntarily entered health-related data as
                described in the{' '}
                <Link href="/privacy" className="text-primary hover:underline">
                  Privacy Policy
                </Link>
                . I understand this is a peer-support platform, not a medical service.
              </span>
            </label>
            {errors.consent && (
              <p className="text-xs text-destructive">{errors.consent.message}</p>
            )}
          </div>

          <Button type="submit" className="w-full" loading={isLoading}>
            {isLoading ? 'Creating account…' : 'Create free account'}
          </Button>
        </form>

        <MedicalDisclaimer compact />

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link href="/login" className="text-primary font-medium hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  )
}
