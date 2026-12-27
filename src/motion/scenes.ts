export interface SignalScene {
  id: string
  colorVar: '--signal-core' | '--accent-deep'
}

// Doc order must match the order sections actually appear on the page.
// The signal stays coral throughout -- it deepens to vermilion only for
// Capabilities, marking the one deliberate shift into "computational"
// territory, rather than cycling through a different hue per section.
export const SIGNAL_SCENES: SignalScene[] = [
  { id: 'hero', colorVar: '--signal-core' },
  { id: 'about', colorVar: '--signal-core' },
  { id: 'capabilities', colorVar: '--accent-deep' },
  { id: 'work', colorVar: '--signal-core' },
  { id: 'language', colorVar: '--signal-core' },
  { id: 'experience', colorVar: '--signal-core' },
  { id: 'contact', colorVar: '--signal-core' },
]
