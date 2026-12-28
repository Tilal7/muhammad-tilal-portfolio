import type { TimelineEntry } from './types'

export const timeline: TimelineEntry[] = [
  {
    id: 'freelance',
    range: '2023 — Present',
    location: 'Remote',
    title: 'Freelance Data Science & Machine Learning Developer',
    subtitle: 'Self-employed',
    kind: 'work',
    points: [
      'Delivered development and machine-learning projects for independent clients across healthcare, finance and computer vision.',
      'Designed and deployed a fitness recommendation website combining application development with AI features.',
      'Owned requirements gathering, iterative implementation and client delivery for every engagement, start to finish.',
      'Used version control and AI-assisted development practices throughout prototyping.',
    ],
  },
  {
    id: 'iqra',
    range: 'Feb 2025 — Present',
    location: 'Karachi, Pakistan',
    title: 'BSc Computer Science',
    subtitle: 'Iqra University · in progress',
    kind: 'education',
    points: [
      'Continuing a Computer Science degree, coursework running alongside the freelance work above.',
    ],
  },
  {
    id: 'kiet',
    range: 'Sep 2023 — Jan 2024',
    location: 'Karachi, Pakistan',
    title: 'Computer Science (previous study)',
    subtitle: 'KIET University',
    kind: 'education',
    points: [
      'Began undergraduate Computer Science study here before continuing the degree at Iqra University.',
    ],
  },
]
