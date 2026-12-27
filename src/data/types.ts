export interface NavLink {
  label: string
  href: string
}

export interface SkillGroup {
  id: string
  title: string
  description: string
  items: string[]
}

export type ProjectStatus = 'repo' | 'conceptual' | 'unavailable'

export interface ProjectLink {
  label: string
  href: string
  status: ProjectStatus
}

export interface Project {
  id: string
  title: string
  tagline: string
  problem: string
  contribution: string
  approach: string
  stack: string[]
  pipeline: string[]
  limitations: string
  links: ProjectLink[]
}

export interface TimelineEntry {
  id: string
  range: string
  location: string
  title: string
  subtitle: string
  points: string[]
  kind: 'work' | 'education'
}
