import { useEffect, useId, useRef, useState, type MouseEvent } from 'react'
import { NAV_LINKS } from '../config/site'
import { useScrollEngine } from '../lib/scroll/scroll-context'

export function Navbar() {
  const engine = useScrollEngine()
  const [open, setOpen] = useState(false)
  const menuId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const firstLinkRef = useRef<HTMLAnchorElement>(null)
  const headerRef = useRef<HTMLElement>(null)
  /** Target chosen from the open menu; scrolled to once the menu has unlocked scrolling. */
  const pendingHref = useRef<string | null>(null)

  const go = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault()
    history.replaceState(null, '', href)
    if (open) {
      pendingHref.current = href
      setOpen(false)
      return
    }
    engine.scrollTo(href, { duration: 1.8 })
  }

  // Menu open: lock scroll, focus first link, close on Escape, restore focus.
  useEffect(() => {
    if (!open) return
    engine.setLocked(true)
    firstLinkRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        return
      }
      // Keep focus inside the header (wordmark, close button, menu links).
      if (event.key !== 'Tab' || !headerRef.current) return
      const focusable = Array.from(
        headerRef.current.querySelectorAll<HTMLElement>('a[href], button'),
      ).filter((element) => element.offsetParent !== null)
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (!first || !last) return
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    const toggle = toggleRef.current
    return () => {
      engine.setLocked(false)
      window.removeEventListener('keydown', onKey)
      toggle?.focus({ preventScroll: true })
      const target = pendingHref.current
      pendingHref.current = null
      if (target) engine.scrollTo(target, { duration: 1.8 })
    }
  }, [open, engine])

  return (
    <header ref={headerRef} className="fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-night/75 to-transparent"
      />
      <nav
        aria-label="Primary"
        className="relative z-10 flex h-16 items-center justify-between px-5 sm:px-8 lg:px-[clamp(2rem,4.5vw,5rem)]"
      >
        <a
          href="#top"
          onClick={(event) => go(event, '#top')}
          className="display-caps text-[0.82rem] tracking-[0.02em] text-mist"
        >
          Virgin Mojito
        </a>

        <ul className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={(event) => go(event, link.href)}
                className="text-sm text-mist/80 transition-colors duration-300 hover:text-lime"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <button
          ref={toggleRef}
          type="button"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((value) => !value)}
          className="-mr-2 px-2 py-2 text-sm text-mist md:hidden"
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </nav>

      <div
        id={menuId}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!open}
        className="fixed inset-0 bg-night px-5 pt-[calc(env(safe-area-inset-top)+6rem)] sm:px-8 md:hidden"
      >
        <ul className="flex flex-col gap-3">
          {NAV_LINKS.map((link, i) => (
            <li key={link.href} className="line-mask">
              <a
                ref={i === 0 ? firstLinkRef : undefined}
                href={link.href}
                onClick={(event) => go(event, link.href)}
                className="display-caps block animate-rise text-[clamp(2.2rem,11vw,3.4rem)] leading-[1.05] text-mist"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="accent-italic mt-10 text-xl text-lime-soft">Freshness in every sip</p>
      </div>
    </header>
  )
}
