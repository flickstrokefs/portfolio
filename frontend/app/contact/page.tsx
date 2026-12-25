import type { Metadata } from 'next'
import { LabNotebook } from '@/components/lab-notebook'

export const metadata: Metadata = {
  title: 'Contact | Sudhanshu - S/LAB',
  description: 'Contact Sudhanshu about a project, question, or opportunity.'
}

export default function ContactPage() {
  return <LabNotebook page="contact" />
}
