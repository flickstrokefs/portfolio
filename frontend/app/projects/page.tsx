import type { Metadata } from 'next'
import { LabNotebook } from '@/components/lab-notebook'

export const metadata: Metadata = {
  title: 'Projects | Sudhanshu - S/LAB',
  description: 'Project archive, experiments, and links to work online.'
}

export default function ProjectsPage() {
  return <LabNotebook page="projects" />
}
