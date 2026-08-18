import React, { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './useAuth'

export type AgeMode = 'kids' | 'teens' | 'adults' | 'seniors'

export interface AgeModeConfig {
  id: AgeMode
  label: string
  ageRange: string
  icon: string
  tagline: string
  accentColor: string
  badgeBg: string
  greetingPrefix: string
  simplifiedLanguage: boolean
  largerFont: boolean
  focusAreas: string[]
}

export const AGE_CONFIGS: Record<AgeMode, AgeModeConfig> = {
  kids: {
    id: 'kids',
    label: 'Junior / Kids',
    ageRange: '0–12 yrs',
    icon: '🧒',
    tagline: 'Fun, gentle skin protection & superhero badges!',
    accentColor: '#ff70a6',
    badgeBg: 'rgba(255, 112, 166, 0.15)',
    greetingPrefix: 'Hey Little Hero',
    simplifiedLanguage: true,
    largerFont: false,
    focusAreas: ['Eczema & Rashes', 'Sun Safety Superpowers', 'Gentle Cleansing', 'Bug Bites']
  },
  teens: {
    id: 'teens',
    label: 'Teens & Young Adults',
    ageRange: '13–24 yrs',
    icon: '🧑‍🎤',
    tagline: 'Acne prevention, UV alerts & daily skincare streaks',
    accentColor: '#00e5cc',
    badgeBg: 'rgba(0, 229, 204, 0.15)',
    greetingPrefix: "What's up",
    simplifiedLanguage: false,
    largerFont: false,
    focusAreas: ['Acne & Breakouts', 'Pore Care & Retinoids', 'SPF 50+ Sun Habits', 'Post-Workout Hygiene']
  },
  adults: {
    id: 'adults',
    label: 'Adult / Clinical',
    ageRange: '25–59 yrs',
    icon: '🩺',
    tagline: 'Standard clinical precision, ABCDE metrics & PDF reports',
    accentColor: '#7c5cff',
    badgeBg: 'rgba(124, 92, 255, 0.15)',
    greetingPrefix: 'Welcome back',
    simplifiedLanguage: false,
    largerFont: false,
    focusAreas: ['Melanoma & Moles', 'Psoriasis & Vitiligo', 'Skin Barrier & Aging', 'Dermatologist Export']
  },
  seniors: {
    id: 'seniors',
    label: 'Senior / Golden Care',
    ageRange: '60+ yrs',
    icon: '👓',
    tagline: 'High readability, simplified navigation & caregiver sharing',
    accentColor: '#00e87d',
    badgeBg: 'rgba(0, 232, 125, 0.15)',
    greetingPrefix: 'Good day',
    simplifiedLanguage: true,
    largerFont: true,
    focusAreas: ['Skin Fragility & Bruising', 'Dryness & Hydration', 'Pre-Cancerous Lesions (AK)', '1-Tap Doctor Share']
  }
}

interface AgeModeContextType {
  ageMode: AgeMode
  setAgeMode: (mode: AgeMode) => void
  config: AgeModeConfig
  calculateAgeFromDob: (dob?: string) => number | null
}

const AgeModeContext = createContext<AgeModeContextType | undefined>(undefined)

const STORAGE_KEY = 'dermapredict_age_mode'

export function AgeModeProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [ageMode, setAgeModeState] = useState<AgeMode>(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as AgeMode
    if (saved && AGE_CONFIGS[saved]) return saved
    return 'adults'
  })

  function calculateAgeFromDob(dob?: string): number | null {
    if (!dob) return null
    try {
      const birthDate = new Date(dob)
      if (isNaN(birthDate.getTime())) return null
      const today = new Date()
      let age = today.getFullYear() - birthDate.getFullYear()
      const m = today.getMonth() - birthDate.getMonth()
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--
      }
      return age
    } catch {
      return null
    }
  }

  // Auto-detect mode if user DOB is provided and user hasn't explicitly set a preference
  useEffect(() => {
    if (user?.dob && !localStorage.getItem(STORAGE_KEY)) {
      const age = calculateAgeFromDob(user.dob)
      if (age !== null) {
        if (age <= 12) setAgeModeState('kids')
        else if (age <= 24) setAgeModeState('teens')
        else if (age >= 60) setAgeModeState('seniors')
        else setAgeModeState('adults')
      }
    }
  }, [user?.dob])

  const setAgeMode = (mode: AgeMode) => {
    setAgeModeState(mode)
    localStorage.setItem(STORAGE_KEY, mode)
  }

  return (
    <AgeModeContext.Provider
      value={{
        ageMode,
        setAgeMode,
        config: AGE_CONFIGS[ageMode],
        calculateAgeFromDob,
      }}
    >
      {children}
    </AgeModeContext.Provider>
  )
}

export function useAgeMode() {
  const context = useContext(AgeModeContext)
  if (!context) {
    throw new Error('useAgeMode must be used within an AgeModeProvider')
  }
  return context
}
