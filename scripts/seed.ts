/**
 * Ostrava Seed Script
 * Creates 8 demo users with profiles and 25 realistic Moments.
 *
 * Usage: npm run seed
 * Requires SUPABASE_SERVICE_ROLE_KEY in .env.local
 */

import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !serviceKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local')
  process.exit(1)
}

// Admin client — bypasses RLS
const admin = createClient(supabaseUrl, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

// ─── Demo users ────────────────────────────────────────────────────────────────

const DEMO_USERS = [
  {
    email: 'emma@ostrava.demo',
    password: 'demo-password-123',
    profile: {
      display_name: 'Emma W.',
      username: 'emmaw',
      bio: 'T1D since 2010. Trail runner. Obsessed with pizza bolus timing. On a Dexcom G7.',
      insulin_method: 'MDI',
      cgm: true,
      years_with_t1d: 14,
      country: 'Netherlands',
    },
  },
  {
    email: 'lucas@ostrava.demo',
    password: 'demo-password-123',
    profile: {
      display_name: 'Lucas B.',
      username: 'lucasb',
      bio: 'Diagnosed at 6. Now 28. Pump wearer, tech nerd, always chasing TIR.',
      insulin_method: 'Pump',
      cgm: true,
      years_with_t1d: 22,
      country: 'Belgium',
    },
  },
  {
    email: 'sarah@ostrava.demo',
    password: 'demo-password-123',
    profile: {
      display_name: 'Sarah K.',
      username: 'sarahk',
      bio: 'Night shifts + T1D = constant adventure. Nurse by day, carb counter by night.',
      insulin_method: 'MDI',
      cgm: false,
      years_with_t1d: 8,
      country: 'UK',
    },
  },
  {
    email: 'raj@ostrava.demo',
    password: 'demo-password-123',
    profile: {
      display_name: 'Raj M.',
      username: 'rajm',
      bio: 'T1D for 5 years. Figuring it out one correction at a time. Vegetarian T1D challenges welcome.',
      insulin_method: 'Pump',
      cgm: true,
      years_with_t1d: 5,
      country: 'India',
    },
  },
  {
    email: 'ines@ostrava.demo',
    password: 'demo-password-123',
    profile: {
      display_name: 'Inês F.',
      username: 'inesf',
      bio: 'Marathoner with T1D. Sport and insulin are my two full-time jobs.',
      insulin_method: 'MDI',
      cgm: true,
      years_with_t1d: 19,
      country: 'Portugal',
    },
  },
  {
    email: 'tom@ostrava.demo',
    password: 'demo-password-123',
    profile: {
      display_name: 'Tom A.',
      username: 'toma',
      bio: 'Recently diagnosed at 32. Still learning. Very grateful for communities like this.',
      insulin_method: 'MDI',
      cgm: false,
      years_with_t1d: 1,
      country: 'Australia',
    },
  },
  {
    email: 'mia@ostrava.demo',
    password: 'demo-password-123',
    profile: {
      display_name: 'Mia L.',
      username: 'mial',
      bio: 'T1D parent advocate + living with T1D myself. Researcher by trade.',
      insulin_method: 'Pump',
      cgm: true,
      years_with_t1d: 30,
      country: 'USA',
    },
  },
  {
    email: 'daniel@ostrava.demo',
    password: 'demo-password-123',
    profile: {
      display_name: 'Daniel C.',
      username: 'danielc',
      bio: 'Backpacker with a meter and a dream. T1D doesn\'t stop the adventures.',
      insulin_method: 'MDI',
      cgm: true,
      years_with_t1d: 11,
      country: 'Germany',
    },
  },
]

// ─── Demo moments ──────────────────────────────────────────────────────────────

function momentsBelongingTo(userIndex: number, userId: string) {
  const now = new Date()
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 60 * 60 * 1000).toISOString()

  const allMoments = [
    // Emma
    {
      user_id: userId,
      title: 'Nailed the pizza bolus finally 🍕',
      description:
        "Third time this month trying to get the dual-wave timing right for pizza. Extended bolus over 3h actually worked! Started at 6.2, peaked at 9.1 around 2h, came back to 7.8 by 3h. The trick was pre-bolusing 20 min before and extending 60% over 3h.",
      category: 'Meal',
      tags: ['pizza', 'insulin-timing', 'win', 'dual-wave'],
      privacy_level: 'Community',
      occurred_at: hoursAgo(2),
      carbs: 85,
      insulin_units: 7.5,
      glucose_before: 6.2,
      glucose_after: 7.8,
    },
    {
      user_id: userId,
      title: '10km run — suspension strategy worked!',
      description:
        'Suspended pump 45min before, ran at 5.8. Stayed between 4.8 and 6.5 the whole run. Had 15g fast carbs at km 7 just in case. Best run this month.',
      category: 'Exercise',
      tags: ['running', 'sports', 'pump-issue', 'exercise-hypo'],
      privacy_level: 'Community',
      occurred_at: hoursAgo(26),
      glucose_before: 5.8,
      glucose_after: 5.1,
      duration_minutes: 58,
    },
    {
      user_id: userId,
      title: 'Night hypo — 3am wake up',
      description:
        'Woke up sweaty at 3am, CGM alarming at 3.4. Had 3 glucose tabs, rechecked in 15min. Back to 5.8 by 4am. I think the late-night walk after dinner was more intense than I thought.',
      category: 'Night',
      tags: ['night-hypo', 'cgm', 'correction'],
      privacy_level: 'Community',
      occurred_at: hoursAgo(50),
      glucose_before: 3.4,
      glucose_after: 5.8,
      carbs: 15,
    },
  ]

  const byUser: Record<number, typeof allMoments[number][]> = {
    0: allMoments, // Emma gets the first 3
  }

  return byUser[userIndex] ?? []
}

// ─── All moments data ──────────────────────────────────────────────────────────

function buildAllMoments(userIds: string[]): Record<string, unknown>[] {
  const now = new Date()
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 60 * 60 * 1000).toISOString()
  const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000).toISOString()

  return [
    // Emma (index 0)
    {
      user_id: userIds[0],
      title: 'Nailed the pizza bolus finally 🍕',
      description:
        'Third time this month trying dual-wave. Extended bolus over 3h actually worked! Pre-bolused 20min before, extended 60% over 3h. Started at 6.2, peaked briefly at 9.1 at 2h, came back to 7.8.',
      category: 'Meal',
      tags: ['pizza', 'insulin-timing', 'win', 'dual-wave'],
      privacy_level: 'Community',
      occurred_at: hoursAgo(2),
      carbs: 85,
      insulin_units: 7.5,
      glucose_before: 6.2,
      glucose_after: 7.8,
    },
    {
      user_id: userIds[0],
      title: '10km trail run — suspension strategy worked',
      description:
        'Suspended 45min before, started at 5.8. Stayed 4.8-6.5 the whole run. Had 15g fast carbs at km 7 just in case. Best run this month. CGM barely alarmed.',
      category: 'Exercise',
      tags: ['running', 'sports', 'exercise-hypo'],
      privacy_level: 'Community',
      occurred_at: hoursAgo(30),
      glucose_before: 5.8,
      glucose_after: 5.1,
      duration_minutes: 58,
    },
    {
      user_id: userIds[0],
      title: 'Night hypo — 3am wake-up call',
      description:
        'Woke up sweaty, CGM screaming 3.4. Three glucose tabs, rechecked in 15min. Back to 5.8 by 4am. Late-night walk after dinner was probably more intense than I thought.',
      category: 'Night',
      tags: ['night-hypo', 'cgm', 'correction'],
      privacy_level: 'Community',
      occurred_at: hoursAgo(50),
      glucose_before: 3.4,
      glucose_after: 5.8,
      carbs: 15,
    },
    // Lucas (index 1)
    {
      user_id: userIds[1],
      title: 'Pump infusion site failed during work meeting 😬',
      description:
        'Noticed my sugars climbing during a 2h meeting. Checked my site — kinked cannula. Had to do an injection at work for the first time in years. Managed to keep it under 14 with a correction pen.',
      category: 'Experiment',
      tags: ['pump-issue', 'workday', 'correction'],
      privacy_level: 'Community',
      occurred_at: hoursAgo(8),
      glucose_before: 11.2,
      glucose_after: 8.4,
      insulin_units: 3,
    },
    {
      user_id: userIds[1],
      title: 'Finally hit 90% TIR this week!',
      description:
        '90% time in range for the whole week. Honestly shocked. Key change: pre-bolusing 15-20min for every meal instead of at the table. That one habit shift made all the difference.',
      category: 'Win',
      tags: ['tir', 'insulin-timing', 'win'],
      privacy_level: 'Community',
      occurred_at: daysAgo(2),
    },
    {
      user_id: userIds[1],
      title: 'Does stress really spike glucose that fast?',
      description:
        'Had a tense phone call with my boss. Watched my CGM go from 6.2 to 9.8 in 45 minutes without eating anything. No way that was from the coffee. Is stress-induced hyperglycemia this extreme for others?',
      category: 'Question',
      tags: ['stress', 'workday', 'cgm'],
      privacy_level: 'Community',
      occurred_at: daysAgo(3),
      glucose_before: 6.2,
      glucose_after: 9.8,
    },
    // Sarah (index 2)
    {
      user_id: userIds[2],
      title: 'Night shift + T1D = impossible math',
      description:
        'Working 12h night shifts completely ruins my basal pattern. My usual daytime pattern is useless. Starting to suspect I need a completely separate "shift" basal profile. Any nurses/shift workers out there who've figured this out?',
      category: 'Night',
      tags: ['night-hypo', 'workday', 'stress'],
      privacy_level: 'Community',
      occurred_at: hoursAgo(12),
    },
    {
      user_id: userIds[2],
      title: 'Hypo in a patient consultation — handled it',
      description:
        'Started feeling shaky mid-consultation. Had to excuse myself, had 3 glucose tabs in the break room, waited 10 minutes, went back in. Patient none the wiser. I hate this part of T1D. But proud I managed it calmly.',
      category: 'Hypo',
      tags: ['workday', 'correction', 'stress'],
      privacy_level: 'Community',
      occurred_at: daysAgo(1),
      glucose_before: 3.1,
      glucose_after: 5.6,
      carbs: 15,
    },
    // Raj (index 3)
    {
      user_id: userIds[3],
      title: 'Indian food + T1D is a full-time experiment',
      description:
        'Dal + rice + roti + dessert. Tried splitting the bolus across 2h. Still spiked to 14. The glycaemic index of Indian food is all over the place. Anyone have a working strategy for lentil-heavy meals?',
      category: 'Meal',
      tags: ['carb-counting', 'insulin-timing', 'restaurant'],
      privacy_level: 'Community',
      occurred_at: hoursAgo(18),
      carbs: 110,
      insulin_units: 8,
      glucose_before: 6.8,
      glucose_after: 13.5,
    },
    {
      user_id: userIds[3],
      title: 'First month on the pump — honest review',
      description:
        'Just hit one month on my MiniMed. Pros: way more flexibility in basal rates, better night control. Cons: site anxiety, the beeping, and explaining to everyone what this thing on my arm is. Overall: cautiously optimistic.',
      category: 'Experiment',
      tags: ['pump-issue', 'insulin-timing'],
      privacy_level: 'Community',
      occurred_at: daysAgo(4),
    },
    // Inês (index 4)
    {
      user_id: userIds[4],
      title: 'Half marathon fueling strategy — what finally worked',
      description:
        'After 3 failed attempts, here's my protocol: reduced basal by 50% 2h before, started at 7.5, took 20g carbs at km 5, 10, and 15. Finished at 5.2. First time not going hypo in a race. The pre-race reduction window was the key.',
      category: 'Exercise',
      tags: ['running', 'sports', 'exercise-hypo', 'win'],
      privacy_level: 'Community',
      occurred_at: daysAgo(5),
      glucose_before: 7.5,
      glucose_after: 5.2,
      duration_minutes: 118,
    },
    {
      user_id: userIds[4],
      title: 'Travel to Tokyo — insulin survived',
      description:
        '14-hour flight, 9-hour time zone difference. Kept insulin in Frio pouch, brought double the supplies. Managed the time zone by shifting 1h per day for a week before departure. CGM kept alarming on the plane from pressure changes but readings were fine.',
      category: 'Travel',
      tags: ['travel', 'insulin-timing'],
      privacy_level: 'Community',
      occurred_at: daysAgo(10),
    },
    // Tom (index 5)
    {
      user_id: userIds[5],
      title: 'One year since diagnosis — reflecting',
      description:
        'A year ago I was sitting in a hospital being told I had T1D at 32. I was devastated. Now I can count carbs without thinking, sleep through most nights without issues, and feel... okay? Communities like this helped more than I can say. Thank you.',
      category: 'Win',
      tags: ['correction', 'workday'],
      privacy_level: 'Community',
      occurred_at: daysAgo(1),
    },
    {
      user_id: userIds[5],
      title: 'Hyper from alcohol? Never heard of this',
      description:
        'Thought alcohol lowered glucose. Had 2 beers and watched my levels climb to 12. Looked it up after — beer has carbs 🤦. Still figuring out the rules. Any tips for drinking with T1D?',
      category: 'Question',
      tags: ['alcohol', 'correction'],
      privacy_level: 'Community',
      occurred_at: daysAgo(6),
      glucose_before: 7.2,
      glucose_after: 12.1,
    },
    // Mia (index 6)
    {
      user_id: userIds[6],
      title: 'Dawn phenomenon — 30 years in and still frustrating',
      description:
        'Every single morning between 5-7am my glucose climbs regardless of what I ate the night before. I've adjusted my overnight basal multiple times. Anyone else deal with extreme dawn phenomenon? My endo is stumped too.',
      category: 'Night',
      tags: ['dawn-phenomenon', 'insulin-timing', 'night-hypo'],
      privacy_level: 'Community',
      occurred_at: hoursAgo(6),
      glucose_before: 5.2,
      glucose_after: 9.4,
    },
    {
      user_id: userIds[6],
      title: 'Closed loop system — 6 month update',
      description:
        'Six months on DIY Loop. My A1c dropped from 7.8 to 6.9. TIR went from 62% to 81%. The thing that surprised me most: I sleep better now. Not just physically — psychologically. Less fear of the night.',
      category: 'Experiment',
      tags: ['cgm', 'insulin-timing', 'win'],
      privacy_level: 'Community',
      occurred_at: daysAgo(7),
    },
    {
      user_id: userIds[6],
      title: 'Coffee spike is real and valid',
      description:
        'Black coffee, no sugar, no food. Glucose goes from 5.8 to 8.9 in 30 minutes. This is apparently due to cortisol response. Pre-bolusing 0.5u before coffee is now part of my morning routine.',
      category: 'Meal',
      tags: ['coffee', 'dawn-phenomenon', 'correction'],
      privacy_level: 'Community',
      occurred_at: daysAgo(9),
      glucose_before: 5.8,
      glucose_after: 8.9,
      insulin_units: 0.5,
    },
    // Daniel (index 7)
    {
      user_id: userIds[7],
      title: 'Backpacking Southeast Asia with T1D — supply logistics',
      description:
        'About to do 3 months in Vietnam, Cambodia, Thailand. Tips I've gathered: carry 3x the supplies, get documentation from endo, never put insulin in checked luggage. Anyone done long-term travel in humid climates? How do you keep your insulin?',
      category: 'Travel',
      tags: ['travel', 'insulin-timing'],
      privacy_level: 'Community',
      occurred_at: hoursAgo(36),
    },
    {
      user_id: userIds[7],
      title: 'Hypo while hiking at altitude — scary',
      description:
        'Hiking at 3200m in the Alps. Started feeling off at km 8. CGM showed 3.2. I'd over-bolused at breakfast not accounting for the intense altitude climbing. Sat down, had emergency gel, waited 20min. Fine after. Lesson: reduce bolus by 20% for altitude hiking.',
      category: 'Hypo',
      tags: ['sports', 'travel', 'exercise-hypo', 'correction'],
      privacy_level: 'Community',
      occurred_at: daysAgo(8),
      glucose_before: 3.2,
      glucose_after: 6.1,
      carbs: 25,
    },
    {
      user_id: userIds[7],
      title: 'Sensor failing in the heat — Vietnam',
      description:
        'In Ho Chi Minh City, 38°C. My Libre 3 started giving ??? errors constantly. The heat is killing my sensors. Using them as guidelines only and fingerstick testing more. The humidity is also affecting adhesive.',
      category: 'Travel',
      tags: ['travel', 'sensor-fail', 'cgm'],
      privacy_level: 'Community',
      occurred_at: daysAgo(12),
    },
    // More community moments
    {
      user_id: userIds[0],
      title: 'Work from home: snack creep is real',
      description:
        'Working from home means I\'m always near the kitchen. Caught myself grazing without bolusing and ended up at 14.2. Had to do 3 corrections through the day. Need to treat WFH days like office days: structured meals only.',
      category: 'Stress',
      tags: ['work-from-home', 'carb-counting', 'correction'],
      privacy_level: 'Community',
      occurred_at: daysAgo(14),
      glucose_before: 14.2,
      insulin_units: 2.5,
    },
    {
      user_id: userIds[1],
      title: 'First time explaining T1D to a new partner',
      description:
        'Had to explain everything to a new partner: the CGM alarms, the hypo kit on the nightstand, the 3am glucose checks. They were amazing about it. But the vulnerability of that conversation is something no one really prepares you for.',
      category: 'Stress',
      tags: ['stress', 'night-hypo'],
      privacy_level: 'Community',
      occurred_at: daysAgo(16),
    },
    {
      user_id: userIds[4],
      title: 'Restaurant carb count: when you just have to guess',
      description:
        'Dinner at a new Thai restaurant with no nutrition info. Had to eyeball portions and estimate. Guessed 80g carbs, bolused for that. Ended at 8.2 — not bad! The estimation skills you develop after 19 years are wild.',
      category: 'Meal',
      tags: ['restaurant', 'carb-counting'],
      privacy_level: 'Community',
      occurred_at: daysAgo(18),
      carbs: 80,
      insulin_units: 6.5,
      glucose_before: 5.9,
      glucose_after: 8.2,
    },
    {
      user_id: userIds[2],
      title: 'Finally found a CGM that sticks in summer',
      description:
        'After years of sensors falling off in summer heat (I live in a warm climate), tried SkinTac + Fixic overlay. Game changer. Sensor lasted the full 14 days even through a 10k run. Sharing because I was so frustrated before finding this.',
      category: 'Win',
      tags: ['cgm', 'sensor-fail', 'sports'],
      privacy_level: 'Community',
      occurred_at: daysAgo(20),
    },
    {
      user_id: userIds[3],
      title: 'Sick day protocol — does anyone have one that works?',
      description:
        'Got a stomach bug. Couldn\'t eat, glucose was all over the place, ketones were 1.2. My sick day rules from my endo are pretty vague. What's everyone's actual sick day protocol? How do you manage insulin when you can't keep food down?',
      category: 'Question',
      tags: ['sick-day', 'correction', 'insulin-timing'],
      privacy_level: 'Community',
      occurred_at: daysAgo(22),
    },
  ]
}

// ─── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('🩸 Seeding Ostrava demo data...\n')

  const createdUserIds: string[] = []

  // Create auth users
  for (const demoUser of DEMO_USERS) {
    console.log(`Creating user: ${demoUser.email}`)

    const { data, error } = await admin.auth.admin.createUser({
      email: demoUser.email,
      password: demoUser.password,
      email_confirm: true,
    })

    if (error) {
      if (error.message.includes('already been registered')) {
        // Get existing user
        const { data: list } = await admin.auth.admin.listUsers()
        const existing = list.users.find((u) => u.email === demoUser.email)
        if (existing) {
          createdUserIds.push(existing.id)
          console.log(`  → Already exists, using existing ID`)
          continue
        }
      }
      console.error(`  ✗ Error creating user:`, error.message)
      continue
    }

    createdUserIds.push(data.user.id)
    console.log(`  ✓ Created auth user`)

    // Create profile
    const { error: profileError } = await admin.from('profiles').insert({
      user_id: data.user.id,
      ...demoUser.profile,
      account_visibility: 'public',
    })

    if (profileError) {
      console.error(`  ✗ Error creating profile:`, profileError.message)
    } else {
      console.log(`  ✓ Created profile @${demoUser.profile.username}`)
    }
  }

  console.log(`\n✓ Created ${createdUserIds.length} users\n`)

  // Create moments
  if (createdUserIds.length > 0) {
    const moments = buildAllMoments(createdUserIds)
    console.log(`Creating ${moments.length} demo Moments...`)

    const { error: momentsError } = await admin.from('moments').insert(moments)

    if (momentsError) {
      console.error('✗ Error creating moments:', momentsError.message)
    } else {
      console.log(`✓ Created ${moments.length} demo Moments`)
    }
  }

  // Add some follows
  if (createdUserIds.length >= 3) {
    const follows = [
      { follower_user_id: createdUserIds[0], following_user_id: createdUserIds[1] },
      { follower_user_id: createdUserIds[0], following_user_id: createdUserIds[4] },
      { follower_user_id: createdUserIds[1], following_user_id: createdUserIds[0] },
      { follower_user_id: createdUserIds[1], following_user_id: createdUserIds[6] },
      { follower_user_id: createdUserIds[2], following_user_id: createdUserIds[0] },
      { follower_user_id: createdUserIds[3], following_user_id: createdUserIds[1] },
      { follower_user_id: createdUserIds[4], following_user_id: createdUserIds[6] },
      { follower_user_id: createdUserIds[5], following_user_id: createdUserIds[0] },
      { follower_user_id: createdUserIds[5], following_user_id: createdUserIds[4] },
      { follower_user_id: createdUserIds[6], following_user_id: createdUserIds[4] },
    ]

    const { error: followsError } = await admin.from('follows').insert(follows)
    if (!followsError) console.log('✓ Created demo follows')
  }

  console.log('\n🎉 Seed complete!')
  console.log('\nDemo credentials:')
  DEMO_USERS.forEach((u) => {
    console.log(`  ${u.email} / ${u.password}`)
  })
}

main().catch(console.error)
