// ─── Core domain types ────────────────────────────────────────────────────────

export type MomentCategory =
  | 'Meal'
  | 'Exercise'
  | 'Hypo'
  | 'Hyper'
  | 'Night'
  | 'Stress'
  | 'Travel'
  | 'Experiment'
  | 'Win'
  | 'Question'

export type PrivacyLevel = 'Private' | 'Friends' | 'Community'

export type InsulinMethod = 'MDI' | 'Pump'

export type ReactionType = 'Support' | 'Useful' | 'Relatable'

export type AccountVisibility = 'public' | 'private'

// ─── Database row types ────────────────────────────────────────────────────────

export interface Profile {
  id: string
  user_id: string
  display_name: string
  username: string
  bio: string | null
  insulin_method: InsulinMethod | null
  cgm: boolean | null
  years_with_t1d: number | null
  country: string | null
  avatar_url: string | null
  account_visibility: AccountVisibility
  created_at: string
  updated_at: string
}

export interface Moment {
  id: string
  user_id: string
  title: string
  description: string | null
  category: MomentCategory
  tags: string[]
  privacy_level: PrivacyLevel
  occurred_at: string
  carbs: number | null
  insulin_units: number | null
  glucose_before: number | null
  glucose_after: number | null
  duration_minutes: number | null
  notes: string | null
  created_at: string
  updated_at: string
  // Joined fields
  profile?: Profile
  reactions_count?: number
  comments_count?: number
  user_reaction?: ReactionType | null
  is_saved?: boolean
}

export interface Comment {
  id: string
  moment_id: string
  user_id: string
  body: string
  created_at: string
  profile?: Profile
}

export interface Reaction {
  id: string
  moment_id: string
  user_id: string
  type: ReactionType
  created_at: string
}

export interface Follow {
  id: string
  follower_user_id: string
  following_user_id: string
  created_at: string
}

export interface SavedMoment {
  id: string
  user_id: string
  moment_id: string
  created_at: string
}

// ─── UI helper types ───────────────────────────────────────────────────────────

export interface CategoryMeta {
  label: MomentCategory
  icon: string
  color: string
  bgColor: string
  textColor: string
}

export interface InsightStat {
  label: string
  value: string | number
  description?: string
}

// ─── Auth types ────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string
  email: string | undefined
}
