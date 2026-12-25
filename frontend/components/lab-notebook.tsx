'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowUp, ArrowUpRight, Code2, GitBranch, Paperclip, Send, Terminal, MapPin, Radio } from 'lucide-react'
import {
  profile as staticProfile,
  academic as staticAcademic,
  projects as staticProjects,
  skills as staticSkills,
  achievements as staticAchievements,
  responsibilities as staticResponsibilities,
  roadmap as staticRoadmap,
  type Profile,
  type Academic,
  type Project,
  type SkillCompartment,
  type Achievement,
  type RoadmapItem
} from '@/data/content'
import {
  fetchProfile,
  fetchAcademic,
  fetchProjects,
  fetchSkills,
  fetchAchievements,
  fetchCredentials,
  fetchRoadmap
} from '@/lib/api'
import SplitFlapText from './split-flap-text'
import Lanyard from './lanyard'
import WorkshopBackdrop from './workshop-backdrop'
import AcademicPanel from './academic-panel'
import ToolboxSchematic from './toolbox-schematic'
import ExperimentArchive from './experiment-archive'
import TargetCursor from './target-cursor'
import BulletinBoard from './bulletin-board'
import FieldExpeditions from './field-expeditions'
import FutureTrajectory from './future-trajectory'

const reveal = { hidden: { opacity: 0, y: 18 }, visible: { opacity: 1, y: 0, transition: { duration: .45 } } }
export type NotebookPage = 'home' | 'about' | 'projects' | 'field-notes' | 'contact'

const navigation: { href: string; label: string; page: NotebookPage }[] = [
  { href: '/', label: 'Home', page: 'home' },
  { href: '/about', label: 'About', page: 'about' },
  { href: '/projects', label: 'Projects', page: 'projects' },
  { href: '/field-notes', label: 'Field Notes', page: 'field-notes' },
  { href: '/contact', label: 'Contact', page: 'contact' }
]

function Section({ id, label, title, children, blueprint = false }: { id: string; label: string; title: string; children: React.ReactNode; blueprint?: boolean }) {
  return (
    <motion.section id={id} initial="hidden" whileInView="visible" viewport={{ once: true, amount: .12 }} variants={reveal} className={`notebook-section section-contained ${blueprint ? 'blueprint' : 'paper'}`}>
      <div className="section-inner">
        <div className="section-kicker">
          <span>{label}</span>
          <span className="section-rule" />
        </div>
        <h2>{title}</h2>
        {children}
      </div>
    </motion.section>
  )
}

export function LabNotebook({ page = 'home' }: { page?: NotebookPage }) {
  const [status, setStatus] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isInsideProjects, setIsInsideProjects] = useState(false)
  const reduceMotion = useReducedMotion()

  const [profileData, setProfileData] = useState<Profile>(staticProfile)
  const [academicData, setAcademicData] = useState<Academic>(staticAcademic)
  const [skillsList, setSkillsList] = useState<SkillCompartment[]>(staticSkills)
  const [projectsList, setProjectsList] = useState<Project[]>(staticProjects)
  const [achievementsList, setAchievementsList] = useState<Achievement[]>(staticAchievements)
  const [credentialsList, setCredentialsList] = useState<string[]>(staticResponsibilities)
  const [roadmapList, setRoadmapList] = useState<RoadmapItem[]>(staticRoadmap)
  const [backendConnected, setBackendConnected] = useState(false)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ left: 0 })
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    }

    // Resilient centralized fetching via Promise.allSettled
    let isMounted = true
    async function loadBackendData() {
      try {
        const results = await Promise.allSettled([
          fetchProfile(),
          fetchAcademic(),
          fetchProjects(),
          fetchSkills(),
          fetchAchievements(),
          fetchCredentials(),
          fetchRoadmap()
        ])

        if (!isMounted) return

        let anySuccess = false

        if (results[0].status === 'fulfilled') {
          setProfileData(results[0].value)
          anySuccess = true
        }
        if (results[1].status === 'fulfilled') {
          setAcademicData(results[1].value)
          anySuccess = true
        }
        if (results[2].status === 'fulfilled') {
          setProjectsList(results[2].value)
          anySuccess = true
        }
        if (results[3].status === 'fulfilled') {
          setSkillsList(results[3].value)
          anySuccess = true
        }
        if (results[4].status === 'fulfilled') {
          setAchievementsList(results[4].value)
          anySuccess = true
        }
        if (results[5].status === 'fulfilled') {
          setCredentialsList(results[5].value)
          anySuccess = true
        }
        if (results[6].status === 'fulfilled') {
          setRoadmapList(results[6].value)
          anySuccess = true
        }

        if (anySuccess) {
          setBackendConnected(true)
        }
      } catch {
        // Fallback to static content if global network failure
      }
    }

    loadBackendData()
    return () => { isMounted = false }
  }, [])

  async function submitContact(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (isSubmitting) return
    setIsSubmitting(true)
    setStatus('Sending your note…')
    const formElement = e.currentTarget
    const form = new FormData(formElement)
    const payload = Object.fromEntries(form)
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: { 'Content-Type': 'application/json' }
      })
      if (response.ok) {
        const data = await response.json().catch(() => null)
        setStatus(data?.message || 'Message sent! Thanks for reaching out.')
        formElement.reset()
      } else {
        setStatus('Failed to send. Please email directly.')
      }
    } catch {
      setStatus('Failed to send. Please email directly.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <motion.main
      key={page}
      className={`notebook-page page-${page}`}
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.28, ease: 'easeOut' }}
    >
      <nav className="lab-nav">
        <Link href="/" className="nav-mark">S / LAB<span>_</span></Link>
        <div className="nav-links">
          {navigation.map(item => (
            <Link key={item.page} href={item.href} aria-current={page === item.page ? 'page' : undefined}>
              {item.label}
            </Link>
          ))}
        </div>
        <span className="mono nav-status">
          ● ONLINE / 2026
        </span>
      </nav>

      {page === 'home' && <section id="top" className="cover section-contained">
        <div className="cover-grid" />
        <div className="cover-content">
          <div className="label-tag">PORTFOLIO · 2026</div>
          <SplitFlapText />
          <p className="hand eyebrow">Multidisciplinary Systems &amp; Hardware</p>
          <h1>Building things<br /><em>that notice.</em></h1>
          <p className="cover-copy">A portfolio of projects across embedded systems, web applications, and machine learning.</p>
          <div className="cover-footer">
            <div className="cover-facts mono">
              <span>{profileData.institution}</span>
              <span>B.Tech AI/ML · 2024–2028</span>
            </div>
            <div className="cover-stamp">
              STUDENT<br /><small>PORTFOLIO</small>
            </div>
          </div>
          <Link href="/about" className="scroll-cue"><ArrowDown /> explore the notebook</Link>
        </div>
        <WorkshopBackdrop variant="hero" />
        <Lanyard />
        <motion.div drag={!reduceMotion} dragSnapToOrigin className="sticky-note">
          Always stay<br /><strong>curious.</strong>
        </motion.div>
      </section>}

      {page === 'about' && <>
      <Section id="about" label="01 / ABOUT" title="About me.">
        <div className="two-col about-grid">
          <p className="hand big-note">{profileData.bio}</p>
          <motion.div className="classification" whileHover={{ x: 3, y: -2 }}>
            <span>FOCUS AREAS</span>
            <strong>{profileData.classification}</strong>
            <p className="mono">
              STATUS: LEARNING IN PUBLIC<br />
              LOCATION: PHAGWARA, INDIA
            </p>
          </motion.div>
        </div>
      </Section>

      <Section id="academic" label="02 / EDUCATION" title="Academic record." blueprint>
        <AcademicPanel academic={academicData} />
      </Section>

      <Section id="skills" label="03 / SKILLS" title="Technical skills.">
        <ToolboxSchematic skills={skillsList} />
      </Section>
      </>}

      {page === 'projects' && <>
      <motion.section
        id="projects"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.12 }}
        variants={reveal}
        className="notebook-section section-contained blueprint"
        onMouseEnter={() => setIsInsideProjects(true)}
        onMouseLeave={() => setIsInsideProjects(false)}
      >
        <div className="section-inner">
          <div className="section-kicker">
            <span>04 / PROJECTS</span>
            <span className="section-rule" />
          </div>
          <h2>Selected projects.</h2>
          <div className="projects-intro">
            <p>Working prototypes across embedded systems, web interfaces, and applied machine learning.</p>
            <span className="mono">CLICK OR TAP A FOLDER TO VIEW DETAILS ↘</span>
          </div>
          <ExperimentArchive projects={projectsList} />
        </div>
        {isInsideProjects && (
          <TargetCursor
            targetSelector=".cursor-target"
            spinDuration={2}
            hideDefaultCursor={true}
            hoverDuration={0.2}
            parallaxOn={true}
            cursorColor="#f4efdf"
            cursorColorOnTarget="#cf4a45"
          />
        )}
      </motion.section>

      <Section id="practice" label="05 / LINKS" title="Find my work online.">
        <p className="section-lede">GitHub repositories, coding profiles, and online presence.</p>
        <BulletinBoard profile={profileData} />
      </Section>
      </>}

      {page === 'field-notes' && <>
      <Section id="achievements" label="06 / EXPERIENCE" title="Projects &amp; Achievements.">
        <FieldExpeditions academic={academicData} />
      </Section>

      <Section id="credentials" label="07 / CREDENTIALS" title="Memberships &amp; credentials.">
        <div className="credential-grid">
          {credentialsList.length ? credentialsList.map((credential, index) => (
            <div className="credential" key={`${credential}-${index}`}>
              <span className="mono">RECORD / {String(index + 1).padStart(2, '0')}</span>
              <strong>{credential}</strong>
              <span className="verified">ON FILE</span>
            </div>
          )) : <div className="empty-state mono" role="status"><span aria-hidden="true">[ — ]</span><strong>No credentials on file yet.</strong><p>New records will appear here when they are added.</p></div>}
        </div>
      </Section>

      <Section id="roadmap" label="08 / ROADMAP" title="What I'm working on next." blueprint>
        <FutureTrajectory roadmap={roadmapList} />
      </Section>
      </>}

      {page === 'contact' && <>
      <Section id="contact" label="09 / CONTACT" title="Get in touch.">
        <div className="contact-layout">
          <div className="contact-card">
            <Paperclip className="paperclip" />
            <span className="mono">CONTACT · SUDHANSHU</span>
            <h3>Let&apos;s connect.</h3>
            <p className="serif" style={{ color: 'var(--muted)', marginBottom: '1.25rem', fontSize: '0.95rem' }}>
              Have a question, project idea, or opportunity? Feel free to reach out.
            </p>
            <div className="contact-links">
              <a href={`https://${profileData.linkedin}`} target="_blank" rel="noopener noreferrer"><Code2 /> LinkedIn</a>
              <a href={`https://${profileData.github}`} target="_blank" rel="noopener noreferrer"><GitBranch /> GitHub</a>
              <a href={`https://${profileData.coding}`} target="_blank" rel="noopener noreferrer"><Terminal /> Coding profile</a>
            </div>
            <a href={`mailto:${profileData.email}`} className="resume-button">EMAIL DIRECTLY <ArrowUpRight /></a>
          </div>
          <form onSubmit={submitContact} className="contact-form">
            <label>Name<input name="name" required placeholder="Your name" /></label>
            <label>Email<input name="email" type="email" required placeholder="you@example.com" /></label>
            <label>Message<textarea name="message" required rows={4} placeholder="Your message..." /></label>
            <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}><Send /> {isSubmitting ? 'Sending…' : 'Send message'}</button>
            <span className="mono form-status" role="status">{status && <><Radio /> {status}</>}</span>
          </form>
        </div>
      </Section>
      </>}

      <footer>
        <span className="mono">SUDHANSHU VERMA · 2026</span>
        <span className="hand">Building across hardware &amp; software.</span>
        <Link href="/"><ArrowUp /> home</Link>
      </footer>
    </motion.main>
  )
}

export default LabNotebook
