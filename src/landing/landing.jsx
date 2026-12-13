import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import NavBar from '../components/navbar/navbar.jsx'
import Skills from '../components/skills/skill.jsx'
import Footer from '../components/footer/footer.jsx'
import ContactForm from '../components/contact/contact.jsx'
import { useLanguage } from '../i18n/language-context.jsx'
import { cardReveal, scrollReveal, scrollViewport, staggerContainer } from '../components/animations/scroll-reveal.jsx'

const certificates = [
  ['/certificate_microsoft_AI.jpg', '	Microsoft Certified: Azure Ai Fundamentals  – Microsoft Learn'],
  // ['/certifcate_microsoft_skill.jpg', 'Microsoft AI Skills Fest 2026 – Verified Digital Badge (Credly)'],
  ['/certificate4.jpg', 'HSE (Health, Safety & Environment) Certificate'],
  ['/certificate3.jpg', 'Telecommunications Certificate – Asiacell'],
  ['/certificate2.jpg', 'Artificial Intelligence Marathon – Southern Technical University'],
]

function LandingPage() {
  const { direction, language, t } = useLanguage()
  const [coursesWithLessons, setCoursesWithLessons] = useState({})
  const [lessonsReady, setLessonsReady] = useState(false)
  const cv = language === 'ar'
    ? { href: '/uplod/Ali_Jalal_CV_Arabic.pdf', download: 'Ali_Jalal_CV_Arabic.pdf' }
    : { href: '/uplod/Ali-Jalal-CV.pdf', download: 'Ali-Jalal-CV.pdf' }

  useEffect(() => {
    let isMounted = true
    async function loadLessons() {
      try {
        const responses = await Promise.all(t.courses.items.map(async (course) => {
          const response = await fetch(`/api/courses/${course.id}/lessons`)
          const payload = response.ok ? await response.json() : { lessons: [] }
          return [course.id, Boolean(payload.lessons?.length)]
        }))
        if (isMounted) setCoursesWithLessons(Object.fromEntries(responses))
      } catch {
        if (isMounted) setCoursesWithLessons({})
      } finally {
        if (isMounted) setLessonsReady(true)
      }
    }
    void loadLessons()
    return () => { isMounted = false }
  }, [t.courses.items])

  return <><NavBar /><main className="min-h-screen bg-surface" dir={direction}>
    <motion.section id="home" variants={scrollReveal} initial="hidden" whileInView="visible" viewport={scrollViewport} className="container mx-auto flex flex-col items-center justify-between px-4 py-20 scroll-mt-20 md:flex-row">
      <div className="max-w-2xl"><h1 className="mb-4 text-6xl font-bold text-text-heading">{t.landing.name}</h1><h2 className="text-2xl font-bold text-text-heading">{t.landing.role}</h2><p className="mt-4 text-lg leading-8 text-text-body">{t.landing.intro}</p><a href={cv.href} download={cv.download} className="mt-6 inline-flex h-12 w-44 items-center justify-center rounded-md border border-primary text-primary transition-colors hover:bg-primary hover:text-white">{t.landing.downloadCv}</a></div>
      <img src="/profilecv.jpeg" alt={t.landing.name} className="mt-10 h-72 w-72 rounded-full object-cover shadow-lg md:mt-0" />
    </motion.section>

    <motion.div variants={scrollReveal} initial="hidden" whileInView="visible" viewport={scrollViewport}><Skills /></motion.div>

    <motion.section id="services" variants={scrollReveal} initial="hidden" whileInView="visible" viewport={scrollViewport} className="container mx-auto px-4 py-20 scroll-mt-20"><h2 className="mb-8 text-3xl font-bold text-text-heading">{t.landing.servicesTitle}</h2><motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={scrollViewport} className="grid grid-cols-1 gap-8 md:grid-cols-3">{t.landing.serviceCards.map((service, index) => <motion.article variants={cardReveal} key={`landing-service-${index}`} className="rounded-lg border border-border bg-card p-6 shadow transition-shadow hover:shadow-lg"><h3 className="mb-4 text-xl font-bold">{service.title}</h3><p className="text-text-body">{service.description}</p><a href="/services" className="mt-4 inline-block text-primary hover:underline">{t.common.learnMore}</a></motion.article>)}</motion.div></motion.section>

    <motion.section id="projects" variants={scrollReveal} initial="hidden" whileInView="visible" viewport={scrollViewport} className="container mx-auto px-4 py-20 scroll-mt-20"><h2 className="mb-8 text-3xl font-bold text-text-heading">{t.landing.projectsTitle}</h2><div className="featured-projects-panel overflow-hidden rounded-[2.25rem] bg-[#1e1e1f] px-6 py-8 text-zinc-300 md:px-16 md:py-16"><motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={scrollViewport} className="grid grid-cols-1 md:grid-cols-2">{t.landing.featuredProjects.map((project, index) => <motion.article variants={cardReveal} key={`featured-project-${index}`} className={`px-4 py-8 ${index === 0 ? 'border-b border-zinc-700/80 md:border-b-0 md:border-e md:px-12 md:py-0' : index === 1 ? 'border-b border-zinc-700/80 md:border-b-0 md:px-12 md:py-0' : 'md:col-span-2 md:mx-12 md:mt-4 md:border-t md:border-zinc-700/80 md:pt-12'}`}><h3 className="mb-4 text-sm font-bold text-primary">{project.title}</h3><p className="mx-auto max-w-md leading-7">{project.description}</p><a href="/projects" className="mt-6 inline-flex text-sm text-primary transition hover:text-primary-soft">{t.common.learnMore} <span className="px-2" aria-hidden="true">←</span></a></motion.article>)}</motion.div></div></motion.section>

    <motion.section id="certificate" variants={scrollReveal} initial="hidden" whileInView="visible" viewport={scrollViewport} className="container mx-auto px-4 py-20 scroll-mt-20"><h2 className="mb-8 text-3xl font-bold text-text-heading">{t.landing.certificatesTitle}</h2><motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={scrollViewport} className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">{certificates.map(([image, title], index) => <motion.article variants={cardReveal} key={`certificate-${index}`} className="flex flex-col items-center justify-center gap-4 rounded-lg border border-border bg-card p-6 text-center shadow transition-shadow hover:shadow-lg"><img src={image} alt={title} className="h-32 w-32 object-contain" /><h3>{title}</h3></motion.article>)}</motion.div></motion.section>

    <motion.section id="courses" variants={scrollReveal} initial="hidden" whileInView="visible" viewport={scrollViewport} className="container mx-auto px-4 py-20 scroll-mt-20">
      <h2 className="mb-8 text-3xl font-bold text-text-heading">{t.courses.title}</h2>
      <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={scrollViewport} className="grid grid-cols-1 gap-8 md:grid-cols-3">
        {t.courses.items.map((course) => <motion.article variants={cardReveal} key={`landing-course-${course.id}`} className="rounded-lg border border-border bg-card p-6 shadow transition-shadow hover:shadow-lg">
          <h3 className="mb-4 text-xl font-bold">{course.title}</h3>
          <p className="text-text-body">{course.description}</p>
          {lessonsReady && !coursesWithLessons[course.id] && <p className="mt-4 font-bold text-text-heading">{t.courses.empty}</p>}
          <a href={`/courses/${course.id}`} className="mt-4 inline-block text-primary hover:underline">{t.courses.open}</a>
        </motion.article>)}
      </motion.div>
    </motion.section>

    <motion.section id="experience" variants={scrollReveal} initial="hidden" whileInView="visible" viewport={scrollViewport} className="container mx-auto px-4 py-20 scroll-mt-20">
      <h2 className="mb-8 text-3xl font-bold text-text-heading">{t.experience.title}</h2>
      <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={scrollViewport} className="grid grid-cols-1 gap-8 md:grid-cols-3">
        {t.experience.items.map((site) => <motion.article variants={cardReveal} key={`landing-experience-${site.id}`} className="rounded-lg border border-border bg-card p-6 shadow transition-shadow hover:shadow-lg">
          <h3 className="mb-4 text-xl font-bold">{site.title}</h3>
          <p className="text-text-body">{site.description}</p>
          <a href={site.url} target="_blank" rel="noreferrer" className="mt-4 inline-block text-primary hover:underline">{t.experience.openSite}</a>
        </motion.article>)}
      </motion.div>
    </motion.section>

    <motion.section id="contact" variants={scrollReveal} initial="hidden" whileInView="visible" viewport={scrollViewport} className="container mx-auto grid grid-cols-1 gap-10 px-4 py-20 scroll-mt-20 lg:grid-cols-2"><div><h2 className="text-4xl font-bold text-primary md:text-5xl">{t.landing.contactTitle}</h2><p className="mt-4 text-lg leading-8 text-text-body">{t.landing.contactText}</p></div><ContactForm /></motion.section>
    <Footer />
  </main></>
}

export default LandingPage

