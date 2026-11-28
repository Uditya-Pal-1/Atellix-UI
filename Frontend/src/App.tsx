import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, BarChart3, CreditCard, Image as ImageIcon, Layers, LayoutGrid, Lock, MessageSquare, MousePointerClick, Navigation, Package, Palette, Type, Wand2, ChevronDown, Code2, Menu, Search, X } from 'lucide-react'
import { MotionConfig, motion } from 'framer-motion'
import lightLogo from './assets/atellix-logo.webp'
import darkLogo from './assets/atellix-logo-dark-transparent.webp'
import Footer from './components/Footer'
import HomeThemeStudio from './components/HomeThemeStudio'
import HeroShowcase from './components/HeroShowcase'
import PremiumSpotlight from './components/PremiumSpotlight'
import ReviewsSection from './components/ReviewsSection'
import { creatorLinks } from './data/siteContent'
import { components as componentCatalog } from './data/componentCatalog'
import './App.css'
import './playground-preview.css'
import './theme-refresh.css'

const ComponentGallery = lazy(() => import('./components/ComponentGallery'))
const DocsPage = lazy(() => import('./components/DocsPage'))
const ContactPage = lazy(() => import('./components/ContactPage'))
const DotPortrait = lazy(() => import('./components/DotPortrait'))
const Playground = lazy(() => import('./components/Playground'))
const SystemPage = lazy(() => import('./components/SystemPage'))
const AuthPage = lazy(() => import('./components/AuthPage'))
const AdminPage = lazy(() => import('./components/AdminPage'))
const AccountPage = lazy(() => import('./components/AccountPage'))
const LegalPage = lazy(() => import('./components/LegalPage'))
const ChangelogPage = lazy(() => import('./components/ChangelogPage'))
const ResetPasswordPage = lazy(() => import('./components/ResetPasswordPage'))
import BackHomeLink from './components/BackHomeLink'

const categoryMarqueeItems = [
  { category: 'Foundation', icon: <Layers size={15} /> },
  { category: 'Inputs', icon: <MousePointerClick size={15} /> },
  { category: 'Forms', icon: <MessageSquare size={15} /> },
  { category: 'Data', icon: <BarChart3 size={15} /> },
  { category: 'Navigation', icon: <Navigation size={15} /> },
  { category: 'Feedback', icon: <Package size={15} /> },
  { category: 'Layout', icon: <LayoutGrid size={15} /> },
  { category: 'Landing pages', icon: <ImageIcon size={15} /> },
  { category: 'Content', icon: <Type size={15} /> },
  { category: 'Commerce', icon: <CreditCard size={15} /> },
  { category: 'Security', icon: <Lock size={15} /> },
  { category: 'Animation', icon: <Wand2 size={15} /> },
  { category: 'Design tools', icon: <Palette size={15} /> },
].map((item) => ({
  ...item,
  count: componentCatalog.filter((c) => c.category === item.category).length,
}))

const searchablePages = [
  { label: 'Components', description: 'Browse the interactive component library', path: '/components' },
  { label: 'Themes', description: 'Tune palettes and export design tokens', path: '/themes' },
  { label: 'Playground', description: 'Preview components and inspect the code', path: '/playground' },
  { label: 'Docs', description: 'Guides for using AtellixUI in your project', path: '/docs' },
  { label: 'Contact', description: 'Feedback, bug reports, and email', path: '/contact' },
  { label: 'Design system', description: 'Explore accessibility, spacing, and type', path: '/system' },
  { label: 'About AtellixUI', description: 'Learn about the project and its creator', path: '/about' },
  { label: 'Home', description: 'Return to the AtellixUI overview', path: '/' },
] as const

function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('light')
  const [accentColor, setAccentColor] = useState('#ff8a3d')
  const [copied, setCopied] = useState(false)
  const [copyFailed, setCopyFailed] = useState(false)
  const [me, setMe] = useState<{ name: string; email: string; avatarUrl: string; role: string } | null>(null)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [page, setPage] = useState<string>(() => {
    const path = window.location.pathname.replace(/\/+$/, '')
    return path ? path.slice(1) : 'home'
  })
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [quickSearchOpen, setQuickSearchOpen] = useState(false)
  const [quickSearchQuery, setQuickSearchQuery] = useState('')
  const [selectedComponent, setSelectedComponent] = useState(() =>
    new URLSearchParams(window.location.search).get('component') ?? undefined,
  )
  const rootRef = useRef<HTMLDivElement>(null)
  const quickSearchInputRef = useRef<HTMLInputElement>(null)
  const normalizedSearchQuery = quickSearchQuery.trim().toLowerCase()
  const matchingPages = searchablePages.filter((item) =>
    `${item.label} ${item.description}`.toLowerCase().includes(normalizedSearchQuery),
  )
  const matchingComponents = componentCatalog
    .filter((item) =>
      `${item.name} ${item.category} ${item.summary}`.toLowerCase().includes(normalizedSearchQuery),
    )
    .slice(0, 6)

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/account/me`, { credentials: 'include' })
      .then((r) => r.json())
      .then((j) => { setMe(j.success ? j.user : null) })
      .catch(() => setMe(null))
  }, [page])

  useEffect(() => {
    const handleSearchShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setQuickSearchQuery('')
        setQuickSearchOpen((open) => !open)
      } else if (event.key === 'Escape') {
        setQuickSearchOpen(false)
      }
    }

    window.addEventListener('keydown', handleSearchShortcut)
    return () => window.removeEventListener('keydown', handleSearchShortcut)
  }, [])

  useEffect(() => {
    if (quickSearchOpen) quickSearchInputRef.current?.focus()
  }, [quickSearchOpen])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    const syncPage = () => {
      const path = window.location.pathname.replace(/\/+$/, '')
      setPage(path ? path.slice(1) : 'home')
      setSelectedComponent(new URLSearchParams(window.location.search).get('component') ?? undefined)
      setMobileNavOpen(false)
    }

    window.addEventListener('popstate', syncPage)
    return () => window.removeEventListener('popstate', syncPage)
  }, [])

  useEffect(() => {
    const closeMenus = () => {
      document.querySelectorAll<HTMLDetailsElement>('.nav-resources[open]').forEach((menu) => { menu.open = false })
    }
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      document.querySelectorAll<HTMLDetailsElement>('.nav-resources[open]').forEach((menu) => {
        if (!menu.contains(target)) menu.open = false
      })
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMenus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  useEffect(() => {
    const titles: Record<string, string> = {
      home: 'AtellixUI — Thoughtful React Components',
      themes: 'Themes — AtellixUI',
      components: 'Components — AtellixUI',
      playground: 'Playground — AtellixUI',
      docs: 'Docs — AtellixUI',
      contact: 'Contact — AtellixUI',
      system: 'Design System — AtellixUI',
      about: 'About — AtellixUI',
      login: 'Sign in — AtellixUI',
      register: 'Create account — AtellixUI',
      admin: 'Admin — AtellixUI',
      account: 'My account — AtellixUI',
      privacy: 'Privacy Policy — AtellixUI',
      terms: 'Terms of Service — AtellixUI',
      refund: 'Refund Policy — AtellixUI',
      changelog: 'Changelog — AtellixUI',
      'reset-password': 'Reset password — AtellixUI',
    }
    const readablePage = page.startsWith('blog/') ? 'Journal' : page.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
    document.title = titles[page] ?? (page === 'home' ? 'AtellixUI — Thoughtful React Components' : `${readablePage} — AtellixUI`)
  }, [page])

  useEffect(() => {
    if (page !== 'home') return

    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll<HTMLElement>('.reveal').forEach((item) => item.classList.add('is-visible'))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' },
    )

    const observeRevealItems = () => {
      document.querySelectorAll<HTMLElement>('.reveal:not(.is-visible)').forEach((item) => observer.observe(item))
    }

    const mutationObserver = new MutationObserver(observeRevealItems)
    mutationObserver.observe(rootRef.current ?? document.body, { childList: true, subtree: true })
    observeRevealItems()
    const revealVisibleItems = () => {
      document.querySelectorAll<HTMLElement>('.reveal:not(.is-visible)').forEach((item) => {
        const bounds = item.getBoundingClientRect()
        if (bounds.top <= window.innerHeight && bounds.bottom >= 0) {
          item.classList.add('is-visible')
          observer.unobserve(item)
        }
      })
    }

    window.addEventListener('scroll', revealVisibleItems, { passive: true })
    window.addEventListener('resize', revealVisibleItems)
    // Double rAF ensures DOM is fully painted before checking positions on hard reload
    requestAnimationFrame(() => requestAnimationFrame(revealVisibleItems))
    return () => {
      observer.disconnect()
      mutationObserver.disconnect()
      window.removeEventListener('scroll', revealVisibleItems)
      window.removeEventListener('resize', revealVisibleItems)
    }
  }, [page])

  const handleCopy = async (text: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setCopyFailed(false)
      window.setTimeout(() => setCopied(false), 1200)
      return true
    } catch (error) {
      console.error('Unable to copy the development command:', error)
      setCopied(false)
      setCopyFailed(true)
      window.setTimeout(() => setCopyFailed(false), 2400)
      return false
    }
  }

  const toggleTheme = () => {
    setTheme((current) => current === 'dark' ? 'light' : 'dark')
  }

  const applyAccent = (color: string) => {
    setAccentColor(color)
    rootRef.current?.style.setProperty('--accent', color)
    rootRef.current?.style.setProperty('--accent-strong', color)
    rootRef.current?.style.setProperty('--accent-soft', `${color}1f`)
    rootRef.current?.style.setProperty('--line', `${color}2e`)
    rootRef.current?.style.setProperty('--shadow', `${color}24`)
  }

  const navigateToComponents = (componentId?: string) => {
    const url = new URL('/components', window.location.href)
    if (componentId) url.searchParams.set('component', componentId)
    window.history.pushState({}, '', url)
    setPage('components')
    setSelectedComponent(componentId)
    window.scrollTo({ top: 0, behavior: 'instant' })
    setMobileNavOpen(false)
  }

  const signOut = async () => {
    try {
      await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/account/logout`, { method: 'POST', credentials: 'include' })
    } catch { /* ignore */ }
    setMe(null)
    setUserMenuOpen(false)
  }

  const navigateToPage = (path: string) => {
    window.history.pushState({}, '', path)
    const pathname = new URL(path, window.location.href).pathname.replace(/\/+$/, '')
    setPage(pathname ? pathname.slice(1) : 'home')
    setMobileNavOpen(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  return (
    <MotionConfig reducedMotion="user">
    <div
      ref={rootRef}
      className={`atellix-root relative isolate min-h-screen bg-[var(--bg)] text-[var(--text)] transition-colors duration-[320ms] ${theme}`}
      data-theme={theme}
    >
      <nav className="top-nav" onKeyDown={(event) => {
        if (event.key === 'Escape') setMobileNavOpen(false)
      }}>
        <a href="/" className="brand" aria-label="Atellix UI home" onClick={(event) => {
          event.preventDefault()
          navigateToPage('/')
        }}>
          <img
            src={theme === 'light' ? lightLogo : darkLogo}
            className="brand-logo"
            alt=""
            width={720}
            height={240}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </a>

        <ul id="primary-navigation" className={mobileNavOpen ? 'is-open' : ''}>
          <li className="nav-resources-item">
            <details className="nav-resources">
              <summary aria-label="Open components menu">Components <ChevronDown size={14} aria-hidden="true" /></summary>
              <div className="nav-resources-menu">
                <a href="/components" onClick={(event) => {
                  event.preventDefault()
                  ;(event.currentTarget.closest('details') as HTMLDetailsElement).open = false
                  navigateToComponents()
                }}>All components <span>{componentCatalog.length} interactive previews</span></a>
                <a href="/components?component=contact" onClick={(event) => {
                  event.preventDefault()
                  ;(event.currentTarget.closest('details') as HTMLDetailsElement).open = false
                  navigateToComponents('contact')
                }}>Contact form <span>Forms</span></a>
                <a href="/components?component=data-table" onClick={(event) => {
                  event.preventDefault()
                  ;(event.currentTarget.closest('details') as HTMLDetailsElement).open = false
                  navigateToComponents('data-table')
                }}>Data table <span>Data</span></a>
                <a href="/components?component=dashboard-layout" onClick={(event) => {
                  event.preventDefault()
                  ;(event.currentTarget.closest('details') as HTMLDetailsElement).open = false
                  navigateToComponents('dashboard-layout')
                }}>Dashboard layout <span>Layout</span></a>
                <a href="/components?component=image-bento" onClick={(event) => {
                  event.preventDefault()
                  ;(event.currentTarget.closest('details') as HTMLDetailsElement).open = false
                  navigateToComponents('image-bento')
                }}>Image bento <span>Landing pages</span></a>
              </div>
            </details>
          </li>
          <li><a href="/themes" aria-current={page === 'themes' ? 'page' : undefined} onClick={(event) => {
            event.preventDefault()
            navigateToPage('/themes')
          }}>Themes</a></li>
          <li><a href="/playground" aria-current={page === 'playground' ? 'page' : undefined} onClick={(event) => {
            event.preventDefault()
            navigateToPage('/playground')
          }}>Playground</a></li>
          <li className="nav-resources-item">
            <details className="nav-resources">
              <summary aria-label="Open resources menu">Resources <ChevronDown size={14} aria-hidden="true" /></summary>
              <div className="nav-resources-menu">
                <a href="/docs" aria-current={page === 'docs' ? 'page' : undefined} onClick={(event) => {
                  event.preventDefault()
                  ;(event.currentTarget.closest('details') as HTMLDetailsElement).open = false
                  navigateToPage('/docs')
                }}>Docs <span>Usage guides</span></a>
                <a href="/system" aria-current={page === 'system' ? 'page' : undefined} onClick={(event) => {
                  event.preventDefault()
                  ;(event.currentTarget.closest('details') as HTMLDetailsElement).open = false
                  navigateToPage('/system')
                }}>Design system <span>Tokens, type, accessibility</span></a>
                <a href="/about" aria-current={page === 'about' ? 'page' : undefined} onClick={(event) => {
                  event.preventDefault()
                  ;(event.currentTarget.closest('details') as HTMLDetailsElement).open = false
                  navigateToPage('/about')
                }}>About <span>Project and creator</span></a>
                <a href="/contact" onClick={(event) => {
                  event.preventDefault()
                  ;(event.currentTarget.closest('details') as HTMLDetailsElement).open = false
                  navigateToPage('/contact')
                }}>Contact <span>Feedback &amp; bug reports</span></a>
              </div>
            </details>
          </li>
          <li className="mobile-search-entry">
            <button type="button" onClick={() => { setMobileNavOpen(false); setQuickSearchOpen(true) }}>
              <Search size={15} aria-hidden="true" /> Search pages <kbd>Ctrl K</kbd>
            </button>
          </li>
          <li className="mobile-nav-cta">
            <a href="/playground" onClick={(event) => { event.preventDefault(); navigateToPage('/playground') }}>Open playground <span aria-hidden="true">↗</span></a>
          </li>
          <li className="mobile-nav-cta">
            <a className="mobile-nav-auth" href="/login" onClick={(event) => { event.preventDefault(); navigateToPage('/login') }}>{me ? 'My account' : 'Sign in / Sign up'}</a>
          </li>
        </ul>

        <button
          type="button"
          className="nav-search-trigger"
          aria-label="Search pages and components"
          onClick={() => setQuickSearchOpen(true)}
        >
          <Search size={15} aria-hidden="true" />
          <span>Search</span>
          <kbd aria-hidden="true">⌘K</kbd>
        </button>

        <button
          type="button"
          className={`mobile-nav-toggle ${mobileNavOpen ? 'is-open' : ''}`}
          aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-controls="primary-navigation"
          aria-expanded={mobileNavOpen}
          onClick={() => setMobileNavOpen((open) => !open)}
        >
          <Menu className="mobile-menu-icon" size={19} aria-hidden="true" />
          <X className="mobile-close-icon" size={19} aria-hidden="true" />
        </button>

        <button
          type="button"
          className={`theme-toggle theme-pull ${theme}`}
          aria-label={`Pull the cord to switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          aria-pressed={theme === 'light'}
          onClick={toggleTheme}
        >
          <span key={theme} className="theme-pull-control" aria-hidden="true">
            <span className="theme-pull-cap" />
            <span className="theme-pull-line" onClick={(event) => { event.stopPropagation(); toggleTheme() }}>
              <svg className="theme-pull-rope" viewBox="0 0 18 104" focusable="false">
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  values="0 0; -4 0; 3 0; -2 0; 0 0"
                  keyTimes="0;0.28;0.55;0.8;1"
                  calcMode="spline"
                  keySplines="0.22 1 0.36 1;0.22 1 0.36 1;0.22 1 0.36 1;0.22 1 0.36 1"
                  dur="4.4s"
                  repeatCount="indefinite"
                />
                <path d="M9 0 C9 18 9 34 9 52">
                  <animate
                    attributeName="d"
                    values="M9 0 C9 18 9 34 9 52;M9 0 C8 16 16 28 11 44;M9 0 C10 20 2 36 8 56;M9 0 C9 17 15 30 7 48;M9 0 C9 18 9 34 9 52"
                    keyTimes="0;0.25;0.5;0.75;1"
                    keySplines="0.22 1 0.36 1;0.22 1 0.36 1;0.22 1 0.36 1;0.22 1 0.36 1"
                    calcMode="spline"
                    dur="3.4s"
                    repeatCount="indefinite"
                  />
                </path>
                <circle cx="9" cy="60" r="5.5">
                  <animate attributeName="cx" values="9;14;4;10;9" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.22 1 0.36 1;0.22 1 0.36 1;0.22 1 0.36 1;0.22 1 0.36 1" calcMode="spline" dur="3.4s" repeatCount="indefinite" />
                  <animate attributeName="cy" values="60;54;66;57;60" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.22 1 0.36 1;0.22 1 0.36 1;0.22 1 0.36 1;0.22 1 0.36 1" calcMode="spline" dur="3.4s" repeatCount="indefinite" />
                </circle>
              </svg>
            </span>
            <span className="theme-pull-bulb" />
          </span>
          <span className="theme-toggle-label">{theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>

        {me ? (
          <div className="nav-user-menu">
            <button
              type="button"
              className="nav-account nav-account-btn"
              aria-label="Account menu"
              aria-expanded={userMenuOpen}
              aria-haspopup="menu"
              onClick={() => setUserMenuOpen((o) => !o)}
            >
              {me.avatarUrl
                ? <img src={me.avatarUrl} alt="" />
                : <span className="nav-account-initial" aria-hidden="true">{me.name[0]}</span>}
            </button>
            {userMenuOpen && (
              <div className="nav-user-dropdown" role="menu">
                <div className="nav-user-head">
                  <strong>{me.name}</strong>
                  <small>{me.email}</small>
                </div>
                <button type="button" role="menuitem" onClick={() => { setUserMenuOpen(false); navigateToPage('/account') }}>My account</button>
                {me.role === 'admin' && <button type="button" role="menuitem" onClick={() => { setUserMenuOpen(false); navigateToPage('/admin') }}>Admin console</button>}
                <button type="button" role="menuitem" className="nav-user-logout" onClick={signOut}>Sign out</button>
              </div>
            )}
          </div>
        ) : (
          <a className="nav-signin" href="/login" onClick={(event) => {
            event.preventDefault()
            navigateToPage('/login')
          }}>
            <span>Sign in / Sign up</span>
          </a>
        )}
      </nav>

      {quickSearchOpen && (
        <div
          className="quick-search-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setQuickSearchOpen(false)
          }}
        >
          <section className="quick-search-dialog" role="dialog" aria-modal="true" aria-labelledby="quick-search-title">
            <h2 id="quick-search-title" className="sr-only">Search AtellixUI</h2>
            <div className="quick-search-input-wrap">
              <Search size={18} aria-hidden="true" />
              <input
                ref={quickSearchInputRef}
                type="search"
                value={quickSearchQuery}
                onChange={(event) => setQuickSearchQuery(event.target.value)}
                placeholder="Search pages and components..."
                aria-label="Search pages and components"
              />
              <kbd>ESC</kbd>
            </div>
            <div className="quick-search-results">
              {matchingPages.map((item) => (
                  <button
                    type="button"
                    key={`page-${item.path}`}
                    onClick={() => {
                      setQuickSearchOpen(false)
                      if (item.path === '/components') navigateToComponents()
                      else navigateToPage(item.path)
                    }}
                  >
                    <span className="quick-search-result-icon"><Search size={15} aria-hidden="true" /></span>
                    <span><strong>{item.label}</strong><small>Page · {item.description}</small></span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </button>
                ))}
              {matchingComponents.map((item) => (
                <button
                  type="button"
                  key={`component-${item.id}`}
                  onClick={() => {
                    setQuickSearchOpen(false)
                    navigateToComponents(item.id)
                  }}
                >
                  <span className="quick-search-result-icon"><Code2 size={15} aria-hidden="true" /></span>
                  <span><strong>{item.name}</strong><small>Component · {item.category}</small></span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </button>
              ))}
              {matchingPages.length === 0 && matchingComponents.length === 0 && (
                <p className="quick-search-empty">No pages or components match “{quickSearchQuery}”. Try “themes” or “button”.</p>
              )}
            </div>
            <div className="quick-search-hint"><span>Navigate to a page</span><span><kbd>ESC</kbd> to close</span></div>
          </section>
        </div>
      )}

      <main id="top">
        <motion.div
          key={page}
          className="route-transition"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          <Suspense fallback={<div className="route-loading" role="status">Loading AtellixUI tools…</div>}>
          {page === 'themes' ? (
            <section className="section-block themes-page">
              <div className="wrap">
                <BackHomeLink onClick={(event) => { event.preventDefault(); navigateToPage('/') }} />
                <span className="eyebrow">THEME COLLECTION</span>
                <h1>Set the tone.<br /><em>Make it yours.</em></h1>
                <p className="lead">
                  Choose a canvas for your interface, then tune the accent palette and export the tokens for your own product.
                </p>
                <div className="theme-mode-grid" role="group" aria-label="Choose a theme">
                  <button type="button" className={`theme-mode-card ${theme === 'dark' ? 'is-selected' : ''}`} onClick={() => setTheme('dark')} aria-pressed={theme === 'dark'}>
                    <span className="theme-mode-preview theme-mode-preview-dark" aria-hidden="true"><i /><i /><i /></span>
                    <span className="theme-mode-copy"><strong>Obsidian</strong><small>Deep surfaces with radiant accents</small></span>
                    <span className="theme-mode-status">{theme === 'dark' ? 'Active' : 'Preview'}</span>
                  </button>
                  <button type="button" className={`theme-mode-card ${theme === 'light' ? 'is-selected' : ''}`} onClick={() => setTheme('light')} aria-pressed={theme === 'light'}>
                    <span className="theme-mode-preview theme-mode-preview-light" aria-hidden="true"><i /><i /><i /></span>
                    <span className="theme-mode-copy"><strong>Soft Ivory</strong><small>Warm, considered light-mode surfaces</small></span>
                    <span className="theme-mode-status">{theme === 'light' ? 'Active' : 'Preview'}</span>
                  </button>
                </div>
                <HeroShowcase />
                <div className="theme-studio-heading">
                  <span className="eyebrow">LIVE THEME STUDIO</span>
                  <h2>Fine-tune your design tokens.</h2>
                  <p className="lead">Change the accent color, test it on live components, and copy a ready-to-use token set.</p>
                </div>
                <HomeThemeStudio
                  currentTheme={theme}
                  accentColor={accentColor}
                  onToggleTheme={toggleTheme}
                  onSelectAccent={applyAccent}
                />
              </div>
            </section>
          ) : page === 'components' ? (
            <section className="section-block components-page">
            <div className="wrap">
              <BackHomeLink onClick={(event) => { event.preventDefault(); navigateToPage('/') }} />
              <span className="eyebrow">THE COMPONENT LIBRARY</span>
              <h1>Thoughtful building blocks.<br /><em>Ready for your next idea.</em></h1>
              <p className="lead">
                Browse the interactive library for product interfaces, landing pages, and everyday workflows.
                Select a component to try it, inspect its React source, and copy it into your project.
              </p>
                <ComponentGallery
                  key={`component-library-${selectedComponent ?? 'default'}`}
                  mode="library"
                  theme={theme}
                  onToggleTheme={toggleTheme}
                  initialId={selectedComponent}
                />
            </div>
          </section>

        ) : page === 'playground' ? (
          <section className="section-block playground-page">
            <div className="wrap">
              <BackHomeLink onClick={(event) => { event.preventDefault(); navigateToPage('/') }} />
              <span className="eyebrow">THE INTERACTIVE WORKSPACE</span>
              <h1>Make it yours.<br /><em>See it come together.</em></h1>
              <p className="lead">
                Choose Quick preview for an immediate, lightweight component setup, or switch to the live code editor to change React source and see it run.
              </p>
              <Playground theme={theme} />
              <div className="playground-showcase"><HeroShowcase /></div>
            </div>
          </section>

        ) : page === 'docs' ? (
          <DocsPage onNavigate={navigateToPage} onOpenComponent={navigateToComponents} />

        ) : page === 'contact' ? (
          <ContactPage />

        ) : page === 'changelog' ? (
          <ChangelogPage />
        ) : page === 'privacy' || page === 'terms' || page === 'refund' ? (
          <LegalPage kind={page as 'privacy' | 'terms' | 'refund'} />
        ) : page === 'reset-password' ? (
          <ResetPasswordPage />
        ) : page === 'login' || page === 'register' || page === 'account' ? (
          page === 'account' ? <AccountPage /> : <AuthPage onNavigate={navigateToPage} />

        ) : page === 'admin' ? (
          <AdminPage />

        ) : page === 'system' ? (
          <SystemPage
            theme={theme}
            accentColor={accentColor}
            onToggleTheme={toggleTheme}
            onSelectAccent={applyAccent}
            onNavigateHome={() => navigateToPage('/')}
            onNavigateToThemes={() => navigateToPage('/themes')}
            onNavigateToComponents={() => navigateToComponents()}
          />

        ) : page === 'about' ? (
          <section className="section-block about-page">
            <div className="wrap">
              <BackHomeLink onClick={(event) => { event.preventDefault(); navigateToPage('/') }} />
              <span className="eyebrow">THE PERSON BEHIND THE SYSTEM</span>
              <h1>Built with curiosity.<br /><em>Designed for real work.</em></h1>
              <p className="lead">AtellixUI is an independent React component system built around thoughtful design, practical copy-paste code, and intentional motion.</p>
              <div className="about-founder-card">
                <div className="about-founder-copy">
                  <span className="eyebrow">ARCHITECT & LEAD ENGINEER</span>
                  <h2>Uditya Pal</h2>
                  <p>Full-stack web developer working across HTML, CSS, JavaScript, Node.js, Express, and MongoDB. Public projects range from learning-in-public repositories to Atellix-UI, an AI salary prediction model, Smart Study Planner, PrepConnect, and a personal portfolio.</p>
                  <div className="link-row">
                    {creatorLinks.map((link) => link.label === 'GitHub' ? (
                      <a key={link.label} href={link.href} target="_blank" rel="noreferrer" className="profile-link github-profile-link" aria-label="Visit Uditya Pal's GitHub profile and explore repositories">
                        <span className="github-orbit" aria-hidden="true"><span className="github-orbit-track" /><Code2 size={20} /><i /></span>
                        <span className="github-link-copy"><strong>GitHub</strong><small>Explore repositories</small></span>
                        <ArrowUpRight className="github-link-arrow" size={15} />
                      </a>
                    ) : <a key={link.label} href={link.href} target="_blank" rel="noreferrer" className="profile-link">{link.label}<ArrowUpRight size={14} /></a>)}
                  </div>
                </div>
                <DotPortrait theme={theme} />
              </div>
              <div className="about-note"><span className="system-index">ATX</span><p>AtellixUI pairs a growing component library with a live playground, a token-based theme studio, and a design system reference — all built to be copied into real products.</p></div>
              <div className="about-why">
                <span className="eyebrow">WHY THIS PROJECT EXISTS</span>
                <div className="grid g3">
                  <article className="card"><h3>Designs that ship</h3><p>Most component libraries stop at visuals. AtellixUI treats every preview as production-minded code — keyboard support, tokens, and motion included — so copying a component means copying a pattern, not a screenshot.</p></article>
                  <article className="card"><h3>Tokens over taste</h3><p>The whole system reads from a small set of CSS custom properties. Change the accent once and every component, page, and preview follows — which is how real design systems stay consistent at scale.</p></article>
                  <article className="card"><h3>Learning in public</h3><p>This started as a personal exploration of how far a single developer can push interface craft. Every component is a small lesson in interaction design, accessibility, and motion — built openly so others can learn from it.</p></article>
                </div>
              </div>
            </div>
          </section>

        ) : page !== 'home' ? (
          <section className="section-block">
            <div className="wrap">
              <BackHomeLink onClick={(event) => { event.preventDefault(); navigateToPage('/') }} />
              <span className="eyebrow">404</span>
              <h1>That page has moved.</h1>
              <p className="lead">The page you're looking for isn't part of the AtellixUI component library.</p>
              <button type="button" className="btn" onClick={() => navigateToPage('/components')}>Browse components <span aria-hidden="true">↗</span></button>
            </div>
          </section>
        ) : (
          <>
          <section className="hero">
          <div className="wrap hero-layout">
            <div className="hero-copy reveal">
              <div className="hero-kicker">
                <span className="status-dot" aria-hidden="true" />
                <span>React component system</span>
                <span className="kicker-divider" />
                <span>01 / 04</span>
              </div>
              <h1>
                A thoughtful starting point for <em>better interfaces.</em>
              </h1>
              <p className="sub">
                Explore working React patterns, tune shared design tokens, and copy a clear starting point for your next product interface.
              </p>

              <div className="row">
                <a href="/components" className="btn" onClick={(event) => {
                  event.preventDefault()
                  navigateToComponents()
                }}>Explore components <span aria-hidden="true">↗</span></a>
                <a href="/system" className="text-link" onClick={(event) => { event.preventDefault(); navigateToPage('/system') }}>Discover the system <span aria-hidden="true">↗</span></a>
              </div>

              <div className="cmd hero-command" role="group" aria-label="Development command">
                <span className="mono"><b>$</b> npm i atellix-ui</span>
                <button type="button" onClick={() => handleCopy('npm i atellix-ui')} aria-live="polite">
                  {copied ? 'Copied' : copyFailed ? 'Copy failed' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="hero-visual reveal">
              <HeroShowcase />
              <div className="hero-visual-meta">
                <span>Live component preview</span>
                <span className="hero-meta-line" />
                <span>React · TypeScript · Tailwind</span>
              </div>
            </div>
          </div>
          </section>

        <section className="component-marquee" aria-label="Component categories">
          <div className="marquee-track">
            {[...componentCatalog, ...componentCatalog].map((item, index) => (
              <span className="marquee-item" key={`${item.id}-${index}`} aria-hidden={index >= componentCatalog.length}>
                {item.name} <small>{item.category}</small>
              </span>
            ))}
          </div>
        </section>

        <section className="component-marquee component-marquee-icons" aria-label="Component categories">
          <div className="marquee-track marquee-track-reverse">
            {[...categoryMarqueeItems, ...categoryMarqueeItems].map((item, index) => (
              <a
                className="marquee-item marquee-item-icon"
                key={`${item.category}-${index}`}
                href={`/components?category=${encodeURIComponent(item.category)}`}
                aria-hidden={index >= categoryMarqueeItems.length}
                tabIndex={index >= categoryMarqueeItems.length ? -1 : 0}
                onClick={(event) => {
                  event.preventDefault()
                  navigateToComponents()
                }}
              >
                <span className="marquee-item-icon-badge">{item.icon}</span>
                {item.category} <small>{item.count}</small>
              </a>
            ))}
          </div>
        </section>

        <section id="components" className="section-block reveal">
          <div className="wrap">
            <span className="eyebrow">Component library</span>
            <h2>Start with a strong building block.</h2>
            <p className="lead">
              Explore six working examples from a growing collection of original components. Each one is designed to be clear, adaptable, and useful beyond the demo.
            </p>
            <Suspense fallback={<div className="component-gallery-loading" aria-hidden="true" />}>
              <ComponentGallery
                mode="featured"
                theme={theme}
                onToggleTheme={toggleTheme}
                onNavigateToComponent={navigateToComponents}
              />
            </Suspense>
            <button type="button" className="components-explore-button" onClick={() => navigateToComponents()}>
              Explore all components <span aria-hidden="true">↗</span>
            </button>
            <PremiumSpotlight />
          </div>
        </section>


        {/* Product contexts describe intended use cases, not customer endorsements. */}
        <section className="section-block reveal">
          <div className="wrap">
            <span className="eyebrow">Designed for different kinds of work</span>
            <h2>One foundation. Many product shapes.</h2>
            <p className="lead">AtellixUI is being shaped for teams building across SaaS, commerce, fintech, creator tools, and developer platforms. These are product contexts we design for, not claimed customer logos.</p>
            <div className="grid g3">
              {[
                ['SaaS & productivity', 'Dashboards, settings, and multi-step work flows.'],
                ['Commerce & fintech', 'Pricing, checkout patterns, and clear data surfaces.'],
                ['Creator & developer tools', 'Portfolios, docs, and expressive interactive pages.'],
              ].map(([title, text]) => <article className="card product-context-card" key={title}><span className="tag">PRODUCT CONTEXT</span><h3>{title}</h3><p>{text}</p></article>)}
            </div>
            <div className="context-stats">
              {[
                [String(componentCatalog.length), 'interactive components'],
                [String(new Set(componentCatalog.map(c=>c.category)).size), 'organized categories'],
                ['2', 'hand-tuned themes'],
                ['100%', 'token-driven surfaces'],
              ].map(([value, label]) => (
                <div className="context-stat" key={label}><strong>{value}</strong><span>{label}</span></div>
              ))}
            </div>
          </div>
        </section>
        <ReviewsSection />
        <section className="section-block reveal">
          <div className="wrap grid gap-8 lg:grid-cols-[.8fr_1.2fr] lg:items-start">
            <div><span className="eyebrow">Common questions</span><h2>Start small. Make it yours.</h2><p className="lead">AtellixUI gives you production-minded starting points. Every preview is real, interactive code you can adapt to your product.</p></div>
            <div className="grid gap-3">
              {[
                ['Is this a published npm package?', 'AtellixUI is currently a web-based library — copy components directly from the source panel. Package distribution is on the roadmap.'],
                ['Can I use the components in a product?', 'Yes — every preview ships as readable TSX you own and adapt. Review the repo license for full terms.'],
                ['Does the playground need internet?', 'Basic previews run locally. The optional live code editor mode uses Sandpack and requires a connection.'],
              ].map(([question, answer]) => <details key={question} className="faq-item"><summary className="cursor-pointer font-medium marker:text-orange-300">{question}</summary><p className="mb-0 mt-3 text-sm leading-6 text-zinc-400">{answer}</p></details>)}
            </div>
          </div>
        </section>

        <section className="cta-band reveal">
          <span className="eyebrow">GET STARTED</span>
          <div className="cta-chip-row" aria-hidden="true">
            {[componentCatalog.length + ' components', new Set(componentCatalog.map(c=>c.category)).size + ' categories', '2 themes', 'Copy-paste TSX', 'Token-driven', 'Accessible by default'].map((chip) => (
              <span className="cta-chip" key={chip}>{chip}</span>
            ))}
          </div>
          <h2>{componentCatalog.length} components. One consistent language.</h2>
          <p>Browse the library, tune the tokens, and copy production-ready React patterns into your next interface.</p>
          <button type="button" className="btn" onClick={() => navigateToComponents()}>Explore the library <span aria-hidden="true">↗</span></button>
        </section>

          </>
        )}
          </Suspense>
        </motion.div>
      </main>
      <Footer
        theme={theme}
        onNavigate={(path) => {
          if (path === '/components') {
            navigateToComponents()
          } else {
            navigateToPage(path)
          }
        }}
      />
    </div>
    </MotionConfig>
  )
}

export default App
