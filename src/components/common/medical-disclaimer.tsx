import { AlertCircle } from 'lucide-react'
import { MEDICAL_DISCLAIMER } from '@/lib/constants'
import { cn } from '@/lib/utils'

interface MedicalDisclaimerProps {
  compact?: boolean
  className?: string
}

export function MedicalDisclaimer({ compact = false, className }: MedicalDisclaimerProps) {
  if (compact) {
    return (
      <p className={cn('text-xs text-muted-foreground leading-relaxed', className)}>
        ⚕️ {MEDICAL_DISCLAIMER}
      </p>
    )
  }

  return (
    <div
      className={cn(
        'flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4',
        className,
      )}
    >
      <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
      <p className="text-xs text-amber-800 leading-relaxed">{MEDICAL_DISCLAIMER}</p>
    </div>
  )
}
