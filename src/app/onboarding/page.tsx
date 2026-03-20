'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight } from 'lucide-react'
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
import { MedicalDisclaimer } from '@/components/common/medical-disclaimer'
import { createClient } from '@/lib/supabase/client'
import { profileSchema, type ProfileInput } from '@/lib/validations'
import { toast } from 'sonner'

const STEPS = [
  { title: 'Welcome to Ostrava 👋', subtitle: 'Let's set up your profile' },
  { title: 'About your T1D', subtitle: 'All optional — share only what you're comfortable with' },
]

export default function OnboardingPage() {
  const router = useRouter()
  const supabase = createClient()
  const [step, setStep] = useState(0)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
  })

  const handleNext = async () => {
    const valid = await trigger(['display_name', 'username'])
    if (valid) setStep(1)
  }

  const onSubmit = async (data: ProfileInput) => {
    setIsLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }

      const { error } = await supabase.from('profiles').insert({
        user_id: user.id,
        display_name: data.display_name,
        username: data.username.toLowerCase(),
        bio: data.bio || null,
        insulin_method: data.insulin_method ?? null,
        cgm: data.cgm ?? null,
        years_with_t1d: data.years_with_t1d ?? null,
        country: data.country || null,
        account_visibility: 'public',
      })

      if (error) {
        if (error.message.includes('unique')) {
          toast.error('That username is already taken — try another one')
          setStep(0)
        } else {
          throw error
        }
        return
      }

      toast.success('Profile created! Welcome to Ostrava 🎉')
      router.push('/home')
    } catch {
      toast.error('Could not create profile. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm space-y-8">
        {/* Logo */}
        <div className="text-center">
          <span className="text-4xl">🩸</span>
          <div className="mt-2 flex justify-center gap-1.5">
            {STEPS.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 w-8 rounded-full transition-colors ${
                  i <= step ? 'bg-primary' : 'bg-muted'
                }`}
              />
            ))}
          </div>
        </div>

        <div>
          <h1 className="text-2xl font-bold">{STEPS[step].title}</h1>
          <p className="text-sm text-muted-foreground mt-1">{STEPS[step].subtitle}</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {step === 0 && (
            <>
              <div className="space-y-2">
                <Label htmlFor="display_name">What should we call you?</Label>
                <Input
                  id="display_name"
                  placeholder="Emma W."
                  autoFocus
                  {...register('display_name')}
                />
                {errors.display_name && (
                  <p className="text-xs text-destructive">{errors.display_name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="username">Choose a username</Label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">@</span>
                  <Input id="username" placeholder="emmaw" className="pl-7" {...register('username')} />
                </div>
                {errors.username && (
                  <p className="text-xs text-destructive">{errors.username.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Bio (optional)</Label>
                <Textarea
                  id="bio"
                  placeholder="T1D since 2010. Love running. On a Libre 3."
                  className="min-h-[80px]"
                  {...register('bio')}
                />
              </div>

              <Button type="button" className="w-full" onClick={handleNext}>
                Continue
                <ArrowRight className="h-4 w-4" />
              </Button>
            </>
          )}

          {step === 1 && (
            <>
              <p className="text-xs text-muted-foreground bg-muted rounded-xl p-3">
                These fields help personalize your experience and let others connect with you. All are optional.
              </p>

              <div className="space-y-2">
                <Label>Insulin method</Label>
                <Select onValueChange={(v) => setValue('insulin_method', v as 'MDI' | 'Pump')}>
                  <SelectTrigger>
                    <SelectValue placeholder="How do you take insulin?" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MDI">MDI (Multiple daily injections)</SelectItem>
                    <SelectItem value="Pump">Insulin pump</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Do you use a CGM?</Label>
                <Select onValueChange={(v) => setValue('cgm', v === 'true')}>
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
                <Label htmlFor="years_with_t1d">Years living with T1D</Label>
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

              <MedicalDisclaimer compact />

              <Button type="submit" className="w-full" loading={isLoading}>
                {isLoading ? 'Creating profile…' : 'Enter Ostrava 🎉'}
              </Button>

              <button
                type="button"
                className="w-full text-sm text-muted-foreground hover:text-foreground text-center"
                onClick={() => handleSubmit(onSubmit)()}
              >
                Skip for now →
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  )
}
