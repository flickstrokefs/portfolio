export interface Profile {
  name: string
  role: string
  institution: string
  year: string
  classification: string
  bio: string
  github: string
  linkedin: string
  coding: string
  email: string
}

export interface Discipline {
  name: string
  subtitle: string
}

export interface Academic {
  programme: string
  specialization: string
  institution: string
  academicSpanStart: number
  academicSpanEnd: number
  currentSemester: number
  totalSemesters: number
  registrationCode: string
  registrationStatus: string
  recordStatus: string
  cgpa: number
  cgpaScale: number
  enrollmentStart: string
  disciplines: Discipline[]
  // snake_case aliases for compatibility with backend responses
  academic_span_start?: number
  academic_span_end?: number
  current_semester?: number
  total_semesters?: number
  registration_code?: string
  registration_status?: string
  record_status?: string
  cgpa_scale?: number
  enrollment_start?: string
}

export interface AcademicProgress {
  year: number
  semester: number
  totalSemesters: number
  spanStart: number
  spanEnd: number
}

export function getAcademicProgress(academic: Academic, now = new Date()): AcademicProgress {
  const start = academic.enrollmentStart || academic.enrollment_start || `${academic.academicSpanStart}-08`
  const [startYear, startMonth] = start.split('-').map(Number)
  const month = now.getMonth() + 1
  const elapsed = Math.max(0, (now.getFullYear() - startYear) * 2 + (month >= 8 ? 1 : 0))
  const semester = Math.min(academic.totalSemesters, Math.max(1, elapsed))
  return {
    year: Math.ceil(semester / 2),
    semester,
    totalSemesters: academic.totalSemesters,
    spanStart: startYear,
    spanEnd: startYear + Math.ceil(academic.totalSemesters / 2),
  }
}

export interface SkillItem {
  name: string
  level: string
}

export interface SkillCompartment {
  category: string
  subtitle: string
  skills: SkillItem[]
}

export interface ProjectImage {
  src: string
  alt: string
  caption?: string
}

export interface Project {
  id: string
  code: string
  title: string
  objective: string
  tools: string[]
  contribution: string
  outcome: string
  learning: string
  accent: 'red' | 'blue' | 'ink'
  images?: ProjectImage[] | null
  github?: string | null
  liveUrl?: string | null
  status?: string
  repoId?: string
  visible?: boolean
}

export interface Achievement {
  date: string
  title: string
  note: string
}

export interface RoadmapItem {
  label: string
  title: string
  detail: string
}

export const profile: Profile = {
  name: 'Sudhanshu Verma',
  role: 'B.Tech AI/ML · Multidisciplinary Systems',
  institution: 'Lovely Professional University',
  year: '2024-2028',
  classification: 'Embedded Systems × Web Development × AI/ML',
  bio: 'I am a second-year student studying Artificial Intelligence & Machine Learning at Lovely Professional University. I like building systems that bridge hardware and software—wiring sensors, writing clean web frontends, and applying machine learning to real-world data.',
  github: 'github.com/flickstrokefs',
  linkedin: 'linkedin.com/in/flickstroke',
  coding: 'leetcode.com/u/flickstroke',
  email: 'sudhanshuvermafs@gmail.com'
}

export const staticAcademic: Academic = {
  programme: 'B.Tech Artificial Intelligence & Machine Learning',
  specialization: 'Artificial Intelligence & Machine Learning',
  institution: 'Lovely Professional University',
  academicSpanStart: 2024,
  academicSpanEnd: 2028,
  currentSemester: 3,
  totalSemesters: 8,
  registrationCode: '2024-28-LPU',
  registrationStatus: 'ACTIVE',
  recordStatus: 'VERIFIED',
  cgpa: 9.21,
  cgpaScale: 10.0,
  enrollmentStart: '2025-08',
  academic_span_start: 2024,
  academic_span_end: 2028,
  current_semester: 3,
  total_semesters: 8,
  registration_code: '2024-28-LPU',
  registration_status: 'ACTIVE',
  record_status: 'VERIFIED',
  cgpa_scale: 10.0,
  enrollment_start: '2025-08',
  disciplines: [
    { name: 'Data Structures', subtitle: 'Algorithms · Complexity' },
    { name: 'Computer Vision', subtitle: 'Spatial Signal Processing' },
    { name: 'Embedded Systems', subtitle: 'Firmware · Hardware Control' },
    { name: 'Human-Computer Int.', subtitle: 'Ergonomics · Interface Models' }
  ]
}

export const academic: Academic = staticAcademic

export const staticSkills: SkillCompartment[] = [
  {
    category: 'Hardware / Firmware',
    subtitle: 'Interface with reality',
    skills: [
      { name: 'Arduino', level: 'Intermediate' },
      { name: 'C/C++', level: 'Intermediate' },
      { name: 'ESP32', level: 'Beginner' },
      { name: 'Sensors', level: 'Beginner' }
    ]
  },
  {
    category: 'Web Development',
    subtitle: 'Building interfaces',
    skills: [
      { name: 'React', level: 'Intermediate' },
      { name: 'TypeScript', level: 'Intermediate' },
      { name: 'Next.js', level: 'Beginner' },
      { name: 'FastAPI', level: 'Beginner' }
    ]
  },
  {
    category: 'AI / ML',
    subtitle: 'Teaching machines to notice',
    skills: [
      { name: 'Python', level: 'Intermediate' },
      { name: 'scikit-learn', level: 'Intermediate' },
      { name: 'Computer Vision', level: 'Beginner' },
      { name: 'Prompt Design', level: 'Beginner' }
    ]
  }
]

export const skills: SkillCompartment[] = staticSkills

export const staticProjects: Project[] = [
  {
    id: 'sentinel',
    code: 'EXP-01',
    title: 'SENTINEL / NEXAURA',
    objective: 'Real-time telemetry dashboard that streams multi-sensor metrics and detects out-of-range anomalies.',
    tools: ['Python', 'FastAPI', 'React', 'TypeScript'],
    contribution: 'Developed SSE streaming endpoints, designed the real-time chart UI, and wrote threshold anomaly classification logic.',
    outcome: 'Functional prototype streaming simulated sensor buffers at 20 Hz with sub-100ms UI update latency.',
    learning: 'Real-time telemetry requires buffering and event throttling to keep frontend renders smooth.',
    accent: 'red',
    images: [
      {
        src: '/projects/sentinel/cover.svg',
        alt: 'Sentinel telemetry dashboard interface',
        caption: 'Primary real-time anomaly monitoring HUD'
      },
      {
        src: '/projects/sentinel/image-1.svg',
        alt: 'Feature vector extraction and clustering map',
        caption: 'Sensor ingestion and anomaly buffer classification'
      }
    ],
    github: 'https://github.com/flickstrokefs/sentinel',
    liveUrl: 'https://sentinel-demo.vercel.app'
  },
  {
    id: 'aqua',
    code: 'EXP-02',
    title: 'AquaSentinel',
    objective: 'Low-cost telemetry probe for monitoring water quality (turbidity, pH, and temperature) in domestic tanks.',
    tools: ['ESP32', 'Arduino C++', 'Sensors', 'Wi-Fi'],
    contribution: 'Built the waterproof sensor probe assembly and programmed sensor polling and calibration routines.',
    outcome: 'Calibrated analog voltage outputs against known reference solutions to log reliable water readings over Wi-Fi.',
    learning: 'Analog sensor readings in liquid environments require hardware noise filtering and periodic calibration.',
    accent: 'blue',
    images: null,
    github: 'https://github.com/flickstrokefs',
    liveUrl: null
  },
  {
    id: 'miwa',
    code: 'EXP-03',
    title: 'MIWA',
    objective: 'Focused conversational interface built for structured task assistance with minimal visual distractions.',
    tools: ['TypeScript', 'Next.js', 'Tailwind CSS', 'OpenAI API'],
    contribution: 'Built streaming message components, prompt template managers, and local conversation persistence.',
    outcome: 'Clean assistant UI with Markdown rendering, token streaming, and zero clutter.',
    learning: 'Prompt clarity and concise system constraints are more reliable than complex guardrails.',
    accent: 'ink',
    images: null,
    github: 'https://github.com/flickstrokefs',
    liveUrl: null
  },
  {
    id: 'avionics',
    code: 'EXP-04',
    title: 'Rocket Avionics',
    objective: 'Onboard flight computer payload to record apogee, 3-axis acceleration, and descent speed during model rocket launches.',
    tools: ['Embedded C++', 'BMP280', 'MPU6050', 'MicroSD'],
    contribution: 'Wrote the non-blocking flight logger firmware and configured high-frequency sensor interrupts.',
    outcome: 'Verified 50 Hz flight data logging to SD storage with zero dropped packets across test drops.',
    learning: 'High vibration requires strict mechanical dampening and fail-safe power supplies.',
    accent: 'blue',
    images: null,
    github: 'https://github.com/flickstrokefs',
    liveUrl: null
  },
  {
    id: 'heartbeat',
    code: 'EXP-05',
    title: 'Heartbeat Keychain',
    objective: 'Compact pocket-sized gadget that reads finger pulse via optical sensor and mirrors the rhythm with a vibration motor.',
    tools: ['ESP32-C3', 'Pulse Sensor', 'Vibration Motor', 'C++'],
    contribution: 'Prototyped the PCB layout, implemented peak-detection filtering, and tuned PWM vibration strength.',
    outcome: 'Working battery-powered prototype providing instant tactile pulse feedback.',
    learning: 'Optical pulse signals contain motion artifacts that require threshold dynamic smoothing.',
    accent: 'red',
    images: null,
    github: 'https://github.com/flickstrokefs',
    liveUrl: null
  }
]

export const projects: Project[] = staticProjects

export const staticAchievements: Achievement[] = [
  {
    date: 'OCT 2024',
    title: 'Smart India Hackathon (SIH) Internal Nominee',
    note: 'Selected at university stage for IoT automated sensor station prototype.'
  },
  {
    date: 'NOV 2024',
    title: 'NASA Space Apps Challenge Participant',
    note: 'Explored Earth observation telemetry pipelines under 48-hour deadline.'
  },
  {
    date: 'FEB 2025',
    title: 'Robotics & Mechatronics Symposium Finalist',
    note: 'Demonstrated low-latency telemetry transceiver module with fail-safes.'
  }
]

export const achievements: Achievement[] = staticAchievements

export const staticResponsibilities: string[] = [
  'Technical Lead · University Robotics & Automation Chapter',
  'Hardware Systems Contributor · IoT Research Group',
  'Peer Mentor · Data Structures & Algorithms Study Track',
  'Field Operations Member · LPU Space Systems Club'
]

export const responsibilities: string[] = staticResponsibilities

export const staticRoadmap: RoadmapItem[] = [
  {
    label: 'CURRENT FOCUS',
    title: 'Embedded Linux & Edge Computing',
    detail: 'Building deterministic pipelines on ARM targets and exploring embedded Linux environments for robotics.'
  },
  {
    label: 'NEXT UP',
    title: 'Applied Machine Learning',
    detail: 'Training and deploying lightweight neural networks and computer vision models on microcontrollers and edge hardware.'
  },
  {
    label: 'FUTURE',
    title: 'Multi-Agent Systems & Telemetry',
    detail: 'Designing reliable communication protocols and telemetry tracking for autonomous sensor nodes.'
  }
]

export const roadmap: RoadmapItem[] = staticRoadmap
export const staticProfile: Profile = profile
