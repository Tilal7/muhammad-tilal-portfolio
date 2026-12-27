export interface SignalScene {
  id: string
  colorVar: '--signal-core' | '--accent-compute' | '--accent-warm'
}

// Doc order must match the order sections actually appear on the page.
export const SIGNAL_SCENES: SignalScene[] = [
  { id: 'hero', colorVar: '--signal-core' },
  { id: 'about', colorVar: '--signal-core' },
  { id: 'capabilities', colorVar: '--accent-compute' },
  { id: 'work', colorVar: '--signal-core' },
  { id: 'language', colorVar: '--signal-core' },
  { id: 'experience', colorVar: '--accent-warm' },
  { id: 'contact', colorVar: '--signal-core' },
]
