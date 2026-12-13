import { useLanguage } from '../../i18n/language-context.jsx'
import { useTheme } from '../../theme/theme-context.jsx'
import { motion } from 'framer-motion'
import DarkModeIcon from '@mui/icons-material/DarkMode'
import LightModeIcon from '@mui/icons-material/LightMode'
import { DotLottieReact } from '@lottiefiles/dotlottie-react'


function NavBar() {
  const { direction, t, toggleLanguage } = useLanguage()
  const { isDark, toggleTheme } = useTheme()
  const isDotLottieReact = true
  const links = [
    { name: t.nav.home, href: '/#home' },
    { name: t.nav.services, href: '/#services' },
    { name: t.nav.projects, href: '/#projects' },
    { name: t.nav.certificates, href: '/#certificate' },
    { name: t.nav.courses, href: '/courses' },
    { name: t.nav.experience, href: '/experience' },
  ]

  return (
    <>
    <nav className="sticky top-0 z-50 border-b border-border bg-surface/95 font-tajawal backdrop-blur" dir={direction}>
      <div className="container flex items-center justify-between gap-4 py-4">
        <a href="/#home" className="font-birthstone text-2xl font-bold text-primary" aria-label="A.J home">A.J</a>
        <div className="hidden items-center gap-6 md:flex">
          {links.map((link) => <a key={link.href} href={link.href} className="font-medium text-text-heading transition-colors hover:text-primary">{link.name}</a>)}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={toggleTheme} className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border bg-card text-text-heading transition-colors hover:border-primary hover:text-primary" aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'} title={isDark ? 'Light mode' : 'Dark mode'}>
            {isDark ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}
          </button>
          <button type="button" onClick={toggleLanguage} className="rounded-md border border-primary px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-white" aria-label={t.nav.switchLanguage}>
            {t.nav.switchLanguage}
          </button>
          <a href="/#contact" className="rounded-md bg-primary px-4 py-2 font-medium text-white transition-colors hover:bg-primary-hover">{t.nav.contact}</a>
        </div>
      </div>    
    </nav>
          {isDotLottieReact && (
          <motion.div
            className={`${direction === 'rtl' ? 'order-first' : 'order-last'} h-30 w-30 fixed shrink-0`}
            animate={{ y: [0, -3, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            aria-label="Animated header illustration"
          >
            <DotLottieReact
              src="https://lottie.host/b540930f-729b-4c31-9a6b-50dc92021b61/s366TTUaDf.lottie"
              loop
              autoplay
              className="h-full w-full"
            />
          </motion.div>
        )}
      </>
  )
}

export default NavBar
