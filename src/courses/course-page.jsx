import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import NavBar from '../components/navbar/navbar.jsx'
import { useLanguage } from '../i18n/language-context.jsx'
import { scrollReveal, scrollViewport } from '../components/animations/scroll-reveal.jsx'

const uploadErrorText = {
  'upload-unavailable': 'uploadUnavailable',
  'invalid-video': 'invalidVideo',
  'file-too-large': 'fileTooLarge',
}

function CoursePage({ courseId }) {
  const { direction, t } = useLanguage()
  const course = t.courses.items.find((item) => item.id === courseId)
  const isDevelopment = import.meta.env.DEV
  const [lessons, setLessons] = useState([])
  const [isUploading, setIsUploading] = useState(false)
  const [status, setStatus] = useState('')
  const [lessonStats, setLessonStats] = useState({})

  const [viewerId] = useState(() => {
    const key = 'portfolio:lesson-viewer'
    let id = window.localStorage.getItem(key)
    if (!id) {
      if (window.crypto?.randomUUID) {
        id = window.crypto.randomUUID()
      } else {
        const values = new Uint32Array(4)
        window.crypto.getRandomValues(values)
        id = `viewer-${Array.from(values, (value) => value.toString(16)).join('-')}`
      }
      window.localStorage.setItem(key, id)
    }
    return id
  })

  useEffect(() => {
    let isMounted = true

    async function loadLessons() {
      try {
        const response = await fetch(`/api/courses/${courseId}/lessons`)
        const payload = response.ok ? await response.json() : { lessons: [] }
        const loadedLessons = payload.lessons || []
        if (isMounted) setLessons(loadedLessons)

        const statsEntries = await Promise.all(loadedLessons.map(async (lesson) => {
          try {
            const statsResponse = await fetch(`/api/courses/${courseId}/lessons/${lesson.id}/stats?viewerId=${encodeURIComponent(viewerId)}`)
            if (!statsResponse.ok) return [lesson.id, { views: 0, likes: 0, liked: false }]
            return [lesson.id, await statsResponse.json()]
          } catch {
            return [lesson.id, { views: 0, likes: 0, liked: false }]
          }
        }))
        if (isMounted) setLessonStats(Object.fromEntries(statsEntries))
      } catch {
        if (isMounted) setLessons([])
      }
    }

    void loadLessons()
    return () => { isMounted = false }
  }, [courseId, viewerId])

  const registerView = async (lessonId) => {
    try {
      const response = await fetch(`/api/courses/${courseId}/lessons/${lessonId}/views`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ viewerId }),
      })
      if (response.ok) {
        const stats = await response.json()
        setLessonStats((current) => ({ ...current, [lessonId]: stats }))
      }
    } catch {
      // Stats are non-critical and should not interrupt video playback.
    }
  }

  const toggleLike = async (lessonId) => {
    try {
      const response = await fetch(`/api/courses/${courseId}/lessons/${lessonId}/likes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ viewerId }),
      })
      if (response.ok) {
        const stats = await response.json()
        setLessonStats((current) => ({ ...current, [lessonId]: stats }))
      }
    } catch {
      // Stats are non-critical and should not interrupt video playback.
    }
  }

  const handleUpload = async (event) => {
    event.preventDefault()
    const files = [...event.target.video.files]
    if (!files.length) return

    setIsUploading(true)
    setStatus('')

    try {
      const customTitle = event.target.elements.title.value.trim()
      for (const [index, file] of files.entries()) {
        const body = new FormData()
        body.append('video', file)
        body.append('title', files.length > 1 && customTitle ? `${customTitle} ${index + 1}` : customTitle)
        const response = await fetch(`/api/courses/${courseId}/lessons`, { method: 'POST', body })
        const payload = await response.json().catch(() => ({}))
        if (!response.ok) {
          const messageKey = uploadErrorText[payload.error] || 'uploadFailed'
          throw new Error(t.courses[messageKey])
        }
        setLessons((current) => [...current, payload.lesson])
      }
      event.target.reset()
      setStatus(t.courses.uploadSuccess)
    } catch (error) {
      setStatus(error.message || t.courses.uploadFailed)
    } finally {
      setIsUploading(false)
    }
  }

  const handleDelete = async (lesson) => {
    if (!window.confirm(`${t.courses.deleteConfirm}\n${lesson.title}`)) return
    setStatus('')
    try {
      const response = await fetch(`/api/courses/${courseId}/lessons/${lesson.id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error()
      setLessons((current) => current.filter((item) => item.id !== lesson.id))
      setStatus(t.courses.deleteSuccess)
    } catch {
      setStatus(t.courses.deleteFailed)
    }
  }

  if (!course) return null

  return <main className="min-h-screen bg-surface" dir={direction}>
    <NavBar />
    <motion.section variants={scrollReveal} initial="hidden" whileInView="visible" viewport={scrollViewport} className="container mx-auto px-4 py-20">
      <a href="/courses" className="text-sm font-medium text-primary hover:underline">{t.courses.back}</a>
      <h1 className="mt-4 text-3xl font-bold text-text-heading">{course.title}</h1>
      <p className="mt-4 max-w-2xl leading-8 text-text-body">{course.description}</p>

      {lessons.length > 0 && <div className="mt-8 grid grid-cols-1 gap-6">
        {lessons.map((lesson) => <article key={lesson.id} className="overflow-hidden rounded-2xl border border-border bg-card p-4 shadow">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold">{lesson.title}</h2>
            {isDevelopment && <button type="button" onClick={() => handleDelete(lesson)} className="rounded-md border border-red-500 px-3 py-1.5 text-sm font-medium text-red-500 transition-colors hover:bg-red-500 hover:text-white">{t.courses.delete}</button>}
          </div>
          <video controls controlsList={isDevelopment ? undefined : 'nodownload'} disablePictureInPicture={!isDevelopment} preload="metadata" src={lesson.url} onPlay={() => registerView(lesson.id)} onContextMenu={isDevelopment ? undefined : (event) => event.preventDefault()} className="aspect-video w-full rounded-xl bg-black" />
          <div className="mt-3 flex items-center gap-5 text-sm font-medium text-text-body" dir={direction}>
            <button type="button" onClick={() => toggleLike(lesson.id)} aria-pressed={lessonStats[lesson.id]?.liked || false} className={`inline-flex items-center gap-2 rounded-full px-3 py-2 transition-colors ${lessonStats[lesson.id]?.liked ? 'bg-primary/15 text-primary' : 'hover:bg-primary/10'}`}>
              <svg viewBox="0 0 24 24" fill={lessonStats[lesson.id]?.liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                <path d="M7 10v12H3V10h4Zm0 11h10.1a2 2 0 0 0 2-1.7l1.1-7A2 2 0 0 0 18.2 10H14l.6-3.2A2.7 2.7 0 0 0 12 3.5L7 10Z" />
              </svg>
              <span>{lessonStats[lesson.id]?.likes || 0}</span>
              <span>{lessonStats[lesson.id]?.liked ? t.courses.liked : t.courses.like}</span>
            </button>
            <span className="inline-flex items-center gap-2" title={t.courses.views}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />
              </svg>
              <span>{lessonStats[lesson.id]?.views || 0}</span>
              <span>{t.courses.views}</span>
            </span>
          </div>
        </article>)}
      </div>}

      {isDevelopment && <form onSubmit={handleUpload} className="mt-8 max-w-xl rounded-2xl border border-border bg-card p-6 shadow">
        <label htmlFor="lesson-title" className="mb-2 block text-sm font-medium text-text-heading">{t.courses.videoTitle}</label>
        <input id="lesson-title" name="title" type="text" maxLength={120} placeholder={t.courses.videoTitlePlaceholder} className="mb-2 block w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-text-heading" />
        <p className="mb-4 text-xs text-text-body">{t.courses.videoTitleHint}</p>
        <input name="video" type="file" accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov" multiple className="block w-full text-sm text-text-body file:me-4 file:rounded-md file:border-0 file:bg-primary file:px-4 file:py-2 file:font-medium file:text-white" />
        <button type="submit" disabled={isUploading} className="mt-4 rounded-md bg-primary px-4 py-2 font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-60">{isUploading ? t.courses.uploading : t.courses.upload}</button>
        {status && <p className="mt-3 text-sm text-text-body">{status}</p>}
      </form>}
    </motion.section>
    <a href="/#home" className="fixed bottom-6 left-6 z-50 rounded-full bg-primary p-4 text-white shadow-lg transition-all duration-300 hover:scale-110 hover:bg-primary-hover hover:shadow-xl" aria-label={t.common.backHome} title={t.common.backHome}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" /><path d="M9 22v-10h6v10" />
      </svg>
    </a>
  </main>
}

export default CoursePage
