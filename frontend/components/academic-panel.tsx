'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { type Academic, staticAcademic } from '@/data/content'

const ACCENTS = ['red', 'amber', 'olive', 'slate']

interface AcademicPanelProps {
  academic: Academic
}

export default function AcademicPanel({ academic }: AcademicPanelProps) {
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

  const disciplinesList = academic?.disciplines || []

  return (
    <div className="academic-dossier-wrapper" aria-label="Academic Details and Active Disciplines">
      {/* Main Two-Zone Dossier Layout */}
      <div className="dossier-layout">
        {/* Zone 1: The Open Academic Record Spread (Left ~65%) */}
        <motion.div
          className="dossier-book"
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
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

        {/* Zone 2: Active Disciplines (Right ~35%) */}
        <div className="active-disciplines-column">
          <div className="disciplines-header-strip">
            <span className="mono disciplines-title">CURRENT SUBJECTS</span>
            <span className="mono disciplines-load-tag">{disciplinesList.length} COURSES</span>
          </div>

          <div className="disciplines-tag-stack">
            {disciplinesList.map((item, i: number) => {
              const rotation = i % 2 === 0 ? -1.2 + i * 0.3 : 1.4 - i * 0.3
              const accentColor = ACCENTS[i % ACCENTS.length]
              const title = item.name
              return (
                <motion.div
                  key={i}
                  className={`discipline-file-card tab-${accentColor}`}
                  style={{ transform: `rotate(${rotation}deg)` }}
                  whileHover={{ y: -3, scale: 1.01, transition: { duration: 0.18 } }}
                >
                  <div className="card-main-body">
                    <span className="card-index-num serif">{String(i + 1).padStart(2, '0')}</span>
                    <div className="card-title-group">
                      <h4 className="card-subject-name serif">{title}</h4>
                      <span className="card-subtitle mono">{item.subtitle}</span>
                    </div>
                  </div>

                  <div className={`card-tab-edge color-${accentColor}`}>
                    <span className="grommet-rivet" />
                    <span className="vertical-tab-label mono">ACTIVE</span>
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
