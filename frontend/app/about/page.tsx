import type { Metadata } from 'next'
import { LabNotebook } from '@/components/lab-notebook'

export const metadata: Metadata = {
  title: 'About | Sudhanshu - S/LAB',
  description: 'Background, academic record, and technical skills.'
}

export default function AboutPage() {
  return <LabNotebook page="about" />
}
