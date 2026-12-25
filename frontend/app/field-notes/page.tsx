import type { Metadata } from 'next'
import { LabNotebook } from '@/components/lab-notebook'

export const metadata: Metadata = {
  title: 'Field Notes | Sudhanshu - S/LAB',
  description: 'Experience, credentials, and a working roadmap.'
}

export default function FieldNotesPage() {
  return <LabNotebook page="field-notes" />
}
