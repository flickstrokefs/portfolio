'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { type Academic, type SkillCompartment, staticAcademic, staticSkills } from '@/data/content'

const ACCENTS = ['red', 'amber', 'olive', 'slate']

interface AcademicPanelProps {
  academic: Academic
  skills: SkillCompartment[]
}

export default function AcademicPanel({ academic, skills }: AcademicPanelProps) {
  const shouldReduceMotion = useReducedMotion()

  const programme = academic?.programme || 'B.Tech Artificial Intelligence & Machine Learning'
  const institution = academic?.institution || 'Lovely Professional University'
  const spanStart = academic?.academicSpanStart ?? academic?.academic_span_start ?? staticAcademic.academicSpanStart
  const spanEnd = academic?.academicSpanEnd ?? academic?.academic_span_end ?? staticAcademic.academicSpanEnd
  const academicSpan = `${spanStart} — ${spanEnd}`

  const currentSemester = academic?.currentSemester ?? academic?.current_semester ?? staticAcademic.currentSemester
  const totalSemesters = academic?.totalSemesters ?? academic?.total_semesters ?? staticAcademic.totalSemesters
  const totalYearsNum = totalSemesters ? Math.ceil(totalSemesters / 2) : 4
  const currentYear = Math.ceil(currentSemester / 2)

  const cgpa = academic?.cgpa ?? staticAcademic.cgpa
  const cgpaScale = academic?.cgpaScale ?? academic?.cgpa_scale ?? staticAcademic.cgpaScale

  const skillAreas = skills.length > 0 ? skills : staticSkills
  const skillCount = skillAreas.reduce((total, area) => total + area.skills.length, 0)

  return (
    <div className="academic-dossier-wrapper" role="group" aria-label="Academic Details and Skills">
      {/* Main Two-Zone Dossier Layout */}
      <div className="dossier-layout">
        {/* Zone 1: The Open Academic Record Spread (Left ~65%) */}
        <motion.div
          className="dossier-book"
          initial={{ opacity: 1, y: 0 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          {/* Center Spine Crease Shadow */}
          <div className="center-spine-crease" aria-hidden="true" />

          {/* Left Page of Spread */}
          <div className="dossier-page left-page">
            <div className="page-inner-content">
              <div className="page-kicker mono">
                <span className="kicker-title">PROGRAMME &amp; INSTITUTION</span>
              </div>
              <div className="dashed-separator" />

              <div className="programme-section" style={{ marginTop: '1rem' }}>
                <span className="field-label-coral mono">DEGREE</span>
                <h3 className="dossier-headline serif" style={{ fontSize: '1.75rem', lineHeight: 1.25, marginTop: '0.25rem' }}>
                  {programme}
                </h3>
              </div>

              <div className="programme-section" style={{ marginTop: '1.5rem' }}>
                <span className="field-label-coral mono">INSTITUTION</span>
                <p className="programme-name serif" style={{ fontSize: '1.25rem', marginTop: '0.25rem' }}>
                  {institution}
                </p>
              </div>

              <div className="programme-section" style={{ marginTop: '1.5rem' }}>
                <span className="field-label-coral mono">ACADEMIC TIMELINE</span>
                <p className="mono" style={{ fontSize: '1.05rem', marginTop: '0.25rem', color: 'var(--foreground)' }}>
                  {academicSpan} (4 Years)
                </p>
              </div>
            </div>
          </div>

          {/* Right Page of Spread */}
          <div className="dossier-page right-page">
            <div className="page-inner-content">
              {/* Progress Line */}
              <div className="position-timeline-block" style={{ marginTop: '0.5rem' }}>
                <span className="field-label-coral mono">CURRENT PROGRESS</span>
                <div className="semesters-callout" style={{ marginTop: '0.35rem', marginBottom: '1rem' }}>
                  <h4 className="serif" style={{ fontSize: '1.6rem', color: 'var(--foreground)', margin: 0 }}>
                    Year {currentYear} · Semester {currentSemester} of {totalSemesters}
                  </h4>
                </div>

                {/* Dynamic Semester Dots Timeline */}
                <div className="semester-dots-timeline" aria-label={`Semester progress: ${currentSemester} of ${totalSemesters} semesters completed`}>
                  <div className="timeline-year-labels mono">
                    {[...Array(totalYearsNum)].map((_, yIdx) => (
                      <span key={yIdx}>YEAR {String(yIdx + 1).padStart(2, '0')}</span>
                    ))}
                  </div>
                  <div className="timeline-dots-track">
                    <div className="timeline-track-line" />
                    <div className="dots-row">
                      {[...Array(totalSemesters)].map((_, idx) => {
                        const sem = idx + 1
                        const isCompleted = sem < currentSemester
                        const isCurrent = sem === currentSemester
                        return (
                          <div
                            key={sem}
                            className={`dot-station ${isCompleted ? 'filled' : isCurrent ? 'current-station' : 'hollow'}`}
                          >
                            <span className="dot-circle" />
                            <span className="dot-num mono">{String(sem).padStart(2, '0')}</span>
                            {isCurrent && (
                              <div className="here-pointer mono">
                                <span className="pointer-triangle">▲</span>
                                <span className="pointer-text">CURRENT</span>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="page-separator-rule" style={{ margin: '1.5rem 0' }} />

              {/* Cumulative GPA Row */}
              <div className="gpa-readout-row">
                <div className="gpa-number-block">
                  <span className="field-label-coral mono">CUMULATIVE CGPA</span>
                  <div className="gpa-figures" style={{ marginTop: '0.35rem' }}>
                    <span className="gpa-val serif">{cgpa}</span>
                    <span className="gpa-max mono">/ <span className="coral-accent">{cgpaScale}</span></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Zone 2: Skills grouped by practice area */}
        <div className="active-skills-column" role="group" aria-label="Skills grouped by category">
          <div className="skills-header-strip">
            <span className="mono skills-header-title">SKILL AREAS</span>
            <span className="mono skills-count-tag">{skillCount} SKILLS</span>
          </div>

          <div className="skill-area-stack">
            {skillAreas.map((area, i: number) => {
              const rotation = i % 2 === 0 ? -1.2 + i * 0.3 : 1.4 - i * 0.3
              const accentColor = ACCENTS[i % ACCENTS.length]
              return (
                <motion.div
                  key={area.category}
                  className={`skill-area-card tab-${accentColor}`}
                  style={{ transform: `rotate(${rotation}deg)` }}
                  whileHover={shouldReduceMotion ? {} : { y: -3, scale: 1.01, transition: { duration: 0.18 } }}
                >
                  <div className="skill-area-heading">
                    <span className="skill-area-index serif">{String(i + 1).padStart(2, '0')}</span>
                    <div className="skill-area-title-group">
                      <h4 className="skill-area-name serif">{area.category}</h4>
                      <span className="skill-area-subtitle mono">{area.subtitle}</span>
                    </div>
                  </div>
                  <div className="skill-chip-list">
                    {area.skills.map((skill) => (
                      <span className="skill-chip mono" key={skill.name}>
                        <span>{skill.name}</span>
                        <small>{skill.level}</small>
                      </span>
                    ))}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
