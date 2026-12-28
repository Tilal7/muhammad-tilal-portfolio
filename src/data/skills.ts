import type { SkillGroup } from './types'

export const skillGroups: SkillGroup[] = [
  {
    id: 'frontend',
    title: 'Frontend & application development',
    description:
      'Building the interface a user actually touches — componentised, responsive and wired up to real data.',
    items: ['React', 'JavaScript', 'HTML', 'CSS'],
  },
  {
    id: 'backend',
    title: 'Backend & APIs',
    description:
      'Python services and REST APIs connecting a frontend to the logic and data behind it.',
    items: ['Python', 'REST APIs', 'C#', 'C', 'JSON'],
  },
  {
    id: 'data',
    title: 'Databases & data processing',
    description:
      'Structuring and processing the data an application or model depends on, through to containerised delivery.',
    items: ['Microsoft SQL Server', 'MongoDB', 'Docker', 'Data processing'],
  },
  {
    id: 'ml',
    title: 'Machine learning & computer vision',
    description:
      'Applied ML — from classification pipelines on structured data to real-time computer vision on video.',
    items: ['Machine learning integration', 'scikit-learn', 'pandas', 'OpenCV', 'Deep learning'],
  },
  {
    id: 'workflow',
    title: 'Engineering & delivery',
    description:
      'The practices around the code: version control, debugging, and the client-facing side of delivery.',
    items: [
      'Git & GitHub',
      'VS Code',
      'Visual Studio',
      'Debugging',
      'AI-assisted coding',
      'Client communication',
    ],
  },
]
