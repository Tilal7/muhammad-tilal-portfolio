import type { Project } from './types'

export const projects: Project[] = [
  {
    id: 'fitness',
    title: 'AI Workout Recommendation Website',
    tagline: 'A full-stack fitness application that replaces a static plan library with a model.',
    problem:
      'Most beginner fitness sites hand every visitor the same generic plan. The brief was to turn a short user intake into something that actually reflects the person answering it.',
    contribution:
      'Designed and built the application end-to-end as a freelance engagement — frontend, backend and the recommendation logic connecting them.',
    approach:
      'A React frontend collects a short intake form; a Python backend turns those answers into a personalised workout plan using machine-learning recommendations rather than a fixed template lookup.',
    stack: ['React', 'Python', 'AI integration'],
    pipeline: [
      'User intake form',
      'Application logic',
      'Recommendation model',
      'Personalised plan output',
    ],
    limitations:
      'A freelance client project — the codebase is private, so this is presented as a case study rather than a public repository.',
    links: [{ label: 'Private client project', href: '', status: 'unavailable' }],
  },
  {
    id: 'fraud',
    title: 'Credit Card Fraud Detection',
    tagline: 'Classification pipelines built and evaluated on heavily imbalanced transaction data.',
    problem:
      'Fraud detection datasets are overwhelmingly one-sided — fraudulent transactions are a tiny fraction of the total, and the obvious accuracy metric is close to meaningless on data shaped like that.',
    contribution:
      'Built and evaluated the classification pipeline independently, from feature engineering through to metric selection.',
    approach:
      'Feature engineering and a resampling strategy address the class imbalance before classification, with evaluation metrics chosen specifically because they hold up on skewed classes rather than defaulting to raw accuracy.',
    stack: ['Python', 'scikit-learn', 'pandas'],
    pipeline: [
      'Transaction data',
      'Preprocessing',
      'Feature engineering',
      'Classification',
      'Evaluation',
    ],
    limitations:
      'A conceptual / academic-style demonstration built on a public dataset, not a production fraud system handling live transactions.',
    links: [{ label: 'Conceptual demonstration', href: '', status: 'conceptual' }],
  },
  {
    id: 'vision',
    title: 'Face & Mask Detection',
    tagline: 'Real-time face detection with a mask-compliance layer on top, running on live video.',
    problem:
      'Translating a classic computer-vision task — face detection — into something that runs live on video input and layers a second, more specific classification on top.',
    contribution: 'Implemented the detection and classification pipeline independently.',
    approach:
      'Classic and deep computer-vision techniques handle face detection on live video, with a mask-compliance classifier layered on top of each detected face.',
    stack: ['Python', 'OpenCV', 'Deep learning'],
    pipeline: ['Video input', 'Face detection', 'Mask classification', 'Annotated output'],
    limitations:
      'A conceptual / academic-style computer-vision demonstration, not a deployed monitoring product.',
    links: [{ label: 'Conceptual demonstration', href: '', status: 'conceptual' }],
  },
]
