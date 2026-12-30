import { useEffect, useRef, useState } from 'react';
import { Briefcase, Code2, FolderKanban, House, Mail, Menu, Moon, Sun, X } from 'lucide-react';

type Section = {
  id: string;
  label: string;
  href: string;
  showInNav: boolean;
  kind: 'hash' | 'page';
};

const SECTIONS: Section[] = [
  { id: 'home', label: 'Home', href: '#home', showInNav: false, kind: 'hash' },
  { id: 'about', label: 'About', href: '#about', showInNav: true, kind: 'hash' },
  { id: 'skills', label: 'Skills', href: '#skills', showInNav: true, kind: 'hash' },
  { id: 'experience', label: 'Experience', href: '#experience', showInNav: true, kind: 'hash' },
  { id: 'projects', label: 'Projects', href: '#projects', showInNav: true, kind: 'hash' },
  { id: 'github', label: 'GitHub', href: '#github', showInNav: true, kind: 'hash' },
  { id: 'education', label: 'Education', href: '#education', showInNav: true, kind: 'hash' },
  { id: 'contact', label: 'Contact', href: '#contact', showInNav: true, kind: 'hash' },
];

const NAV_SECTIONS = SECTIONS.filter((section) => section.showInNav);
const HOME_SECTION = SECTIONS.find((section) => section.id === 'home')!;
const CONTACT_SECTION = SECTIONS.find((section) => section.id === 'contact')!;

const MENU_SECTIONS = [HOME_SECTION, ...NAV_SECTIONS];

// Ordered top-to-bottom to match page flow so spatial position stays predictable.
const DOCK_ITEMS: Array<{ section: Section; Icon: typeof House }> = [
  { section: HOME_SECTION, Icon: House },
  { section: SECTIONS.find((s) => s.id === 'skills')!, Icon: Code2 },
  { section: SECTIONS.find((s) => s.id === 'experience')!, Icon: Briefcase },
  { section: SECTIONS.find((s) => s.id === 'projects')!, Icon: FolderKanban },
  { section: CONTACT_SECTION, Icon: Mail },
];

const DOCK_IDS = new Set(DOCK_ITEMS.map(({ section }) => section.id));

const isHomePath = () =>
  typeof window !== 'undefined' &&
  (window.location.pathname === '/' || window.location.pathname === '/index.html');

const syncHash = (href: string) => {
  const nextUrl = `${window.location.pathname}${window.location.search}${href}`;
  window.history.replaceState(window.history.state, '', nextUrl);
};

type Theme = 'dark' | 'light';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState(HOME_SECTION.id);
  const [theme, setTheme] = useState<Theme>('dark');
  const activeRef = useRef(HOME_SECTION.id);
  const isNavigatingRef = useRef(false);
  const navTimeoutRef = useRef<number | null>(null);
  const syncToCurrentSectionRef = useRef<() => void>(() => {});
  const menuRef = useRef<HTMLDivElement | null>(null);
  const menuToggleRef = useRef<HTMLButtonElement | null>(null);
  const restoreFocusRef = useRef(false);
  const settleCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!isHomePath()) {
      const match = SECTIONS.find((s) => s.kind === 'page' && window.location.pathname.startsWith(s.href));
      if (match) {
        activeRef.current = match.id;
        setActive(match.id);
      }
      const onScroll = () => setScrolled(window.scrollY > 24);
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }

    const clearNavigationLock = () => {
      isNavigatingRef.current = false;
      if (navTimeoutRef.current !== null) {
        window.clearTimeout(navTimeoutRef.current);
        navTimeoutRef.current = null;
      }
    };

    const syncToCurrentSection = () => {
      let current = HOME_SECTION.id;

      const threshold = window.innerWidth < 768 ? 88 : 120;

      for (const section of SECTIONS) {
        if (section.id === 'home') continue;
        const element = document.getElementById(section.id);
        if (element && element.getBoundingClientRect().top <= threshold) {
          current = section.id;
        }
      }

      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 4) {
        current = CONTACT_SECTION.id;
      }

      if (current !== activeRef.current) {
        activeRef.current = current;
        setActive(current);

        const section = SECTIONS.find((item) => item.id === current);
        if (section && section.kind === 'hash') syncHash(section.href);
      }
    };

    syncToCurrentSectionRef.current = syncToCurrentSection;

    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      if (isNavigatingRef.current) return;
      syncToCurrentSection();
    };

    const onScrollEnd = () => {
      if (!isNavigatingRef.current) return;
      clearNavigationLock();
      syncToCurrentSection();
    };

    const unlockOnUserInput = () => {
      if (!isNavigatingRef.current) return;
      clearNavigationLock();
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('scrollend', onScrollEnd);
    window.addEventListener('wheel', unlockOnUserInput, { passive: true });
    window.addEventListener('touchstart', unlockOnUserInput, { passive: true });
    window.addEventListener('keydown', unlockOnUserInput);
    return () => {
      clearNavigationLock();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('scrollend', onScrollEnd);
      window.removeEventListener('wheel', unlockOnUserInput);
      window.removeEventListener('touchstart', unlockOnUserInput);
      window.removeEventListener('keydown', unlockOnUserInput);
      settleCleanupRef.current?.();
      settleCleanupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const initial = document.documentElement.dataset.theme;
    setTheme(initial === 'light' ? 'light' : 'dark');
  }, []);

  useEffect(() => {
    if (!open) return;

    const menu = menuRef.current;
    const toggle = menuToggleRef.current;
    if (!menu) return;

    const background = Array.from(document.querySelectorAll<HTMLElement>('main, footer'));
    background.forEach((element) => element.setAttribute('inert', ''));

    const getFocusable = () => {
      const items = Array.from(menu.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'));
      return toggle ? [toggle, ...items] : items;
    };

    menu.querySelector<HTMLElement>('a[href]')?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        restoreFocusRef.current = true;
        setOpen(false);
        return;
      }

      if (event.key !== 'Tab') return;
      const items = getFocusable();
      if (items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;

      if (event.shiftKey && (current === first || !(current instanceof HTMLElement && items.includes(current)))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const onResize = () => {
      if (window.innerWidth >= 768) {
        restoreFocusRef.current = false;
        setOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);

    return () => {
      background.forEach((element) => element.removeAttribute('inert'));
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      if (restoreFocusRef.current) {
        toggle?.focus({ preventScroll: true });
        restoreFocusRef.current = false;
      }
    };
  }, [open]);

  const toggleTheme = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('theme', next);
    setTheme(next);
  };

  const handleNav = (section: Section) => {
    restoreFocusRef.current = open;
    setOpen(false);

    if (section.kind === 'page') {
      window.location.href = section.href;
      return;
    }

    if (!isHomePath()) {
      window.location.href = `/${section.href}`;
      return;
    }

    isNavigatingRef.current = true;
    activeRef.current = section.id;
    setActive(section.id);
    syncHash(section.href);

    if (navTimeoutRef.current !== null) {
      window.clearTimeout(navTimeoutRef.current);
    }
    navTimeoutRef.current = window.setTimeout(() => {
      isNavigatingRef.current = false;
      navTimeoutRef.current = null;
      syncToCurrentSectionRef.current();
    }, 1000);

    const el = document.querySelector(section.href);
    if (el) {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      settleCleanupRef.current?.();

      // Prevent sticky/above-the-fold focus changes from hijacking the anchor position.
      el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });

      // Lazy islands above the target (e.g. GitHubActivity via client:visible) can change
      // height after hydration/fetch and push the target under the fixed header. Keep the
      // target pinned to its scroll-margin-top until layout settles or the user acts.
      const mt = parseFloat(window.getComputedStyle(el).scrollMarginTop) || 0;
      let active = true;
      let rafId = 0;
      let lastY = window.scrollY;
      const start = window.performance.now();

      const correct = () => {
        if (!active) return;
        const top = el.getBoundingClientRect().top;
        if (Math.abs(top - mt) > 1.5) {
          const nextY = Math.max(0, Math.round(window.scrollY + top - mt));
          window.scrollTo({ top: nextY, behavior: 'auto' });
          lastY = window.scrollY;
        }
      };

      const tick = () => {
        if (!active) return;
        const y = window.scrollY;
        const pageMoving = Math.abs(y - lastY) > 0.5;
        lastY = y;
        // Let native smooth scroll finish uninterrupted; immediately correct instant jumps.
        if (reduceMotion || !pageMoving) correct();
        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);

      const onResize = () => {
        if (!active) return;
        if (reduceMotion || Math.abs(window.scrollY - lastY) < 0.5) correct();
      };

      const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
      if (observer) {
        observer.observe(document.body);
        observer.observe(el);
      }

      const stopTimer = window.setTimeout(() => cancel(), 8000);

      function cancel() {
        if (!active) return;
        active = false;
        window.cancelAnimationFrame(rafId);
        window.clearTimeout(stopTimer);
        observer?.disconnect();
        window.removeEventListener('wheel', cancel);
        window.removeEventListener('touchstart', cancel);
        window.removeEventListener('pointerdown', cancel);
        window.removeEventListener('keydown', cancel);
        window.removeEventListener('resize', cancel);
        if (settleCleanupRef.current === cancel) settleCleanupRef.current = null;
      }

      window.addEventListener('wheel', cancel, { passive: true });
      window.addEventListener('touchstart', cancel, { passive: true });
      window.addEventListener('pointerdown', cancel, { passive: true });
      window.addEventListener('keydown', cancel);
      window.addEventListener('resize', cancel);
      settleCleanupRef.current = cancel;
    }
  };

  const hrefFor = (section: Section) => {
    if (section.kind === 'page') return section.href;
    return `/${section.href}`;
  };

  const themeButton = (className = '') => (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--color-line)] bg-[var(--color-overlay)] text-[var(--color-muted)] transition-colors hover:border-[var(--color-line-strong)] hover:text-[var(--color-accent)] ${className}`}
    >
      {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );

  return (
    <>
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-[var(--color-line)]/80 bg-[var(--color-bg)]/88 backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.12)]'
          : 'bg-transparent'
      }`}
    >
      <nav aria-label="Primary" className="primary-nav mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 sm:px-8 lg:px-10 xl:max-w-7xl 2xl:max-w-[90rem]">
        <a
          href="/"
          className="primary-logo font-display text-lg font-bold tracking-tight text-[var(--color-text)]"
          onClick={(e) => {
            if (!isHomePath()) return;
            e.preventDefault();
            handleNav(HOME_SECTION);
          }}
        >
          <span className="text-[var(--color-accent)]">&lt;</span>
          Eduardo
          <span className="text-[var(--color-accent)]"> /&gt;</span>
        </a>

        <div className="hidden items-center gap-5 lg:gap-8 md:flex">
          {NAV_SECTIONS.map((section) => {
            const isActive = active === section.id;
            return (
              <a
                key={section.id}
                href={hrefFor(section)}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  if (section.kind === 'page') {
                    restoreFocusRef.current = true;
                    setOpen(false);
                    return;
                  }
                  if (!isHomePath()) return;
                  e.preventDefault();
                  handleNav(section);
                }}
                className={`relative inline-flex min-h-11 items-center text-sm font-medium transition-colors after:absolute after:bottom-1 after:left-0 after:h-0.5 after:w-full after:origin-left after:scale-x-0 after:rounded-full after:bg-[var(--color-accent)] after:transition-transform ${
                  isActive
                    ? 'text-[var(--color-accent)] after:scale-x-100'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-text)] hover:after:scale-x-100'
                }`}
              >
                {section.label}
              </a>
            );
          })}
          {themeButton()}
          <a
            href={hrefFor(CONTACT_SECTION)}
            onClick={(e) => {
              if (!isHomePath()) return;
              e.preventDefault();
              handleNav(CONTACT_SECTION);
            }}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-on-accent)] transition-transform hover:-translate-y-0.5 hover:bg-[var(--color-accent-hover)]"
          >
            Contact me
          </a>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {themeButton()}
          <button
            ref={menuToggleRef}
            type="button"
            className="menu-toggle inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--color-line)] text-[var(--color-text)]"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
            {!open && active !== HOME_SECTION.id && !DOCK_IDS.has(active) && (
              <span className="menu-active-dot" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {open && (
        <div
          ref={menuRef}
          id="mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="mobile-menu-panel max-h-[calc(100dvh-72px)] overflow-y-auto overscroll-contain border-t border-[var(--color-line)]/80 bg-[var(--color-bg)]/96 px-5 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur-xl md:hidden"
        >
          <div className="grid grid-cols-2 gap-2">
            {MENU_SECTIONS.map((section) => {
              const isActive = active === section.id;
              return (
                <a
                  key={section.id}
                  href={hrefFor(section)}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    restoreFocusRef.current = true;
                    setOpen(false);
                    if (section.kind === 'page') return;
                    if (!isHomePath()) return;
                    e.preventDefault();
                    handleNav(section);
                  }}
                  className={`flex min-h-12 items-center justify-center rounded-lg border px-2 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'border-[var(--color-accent-border)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                      : 'border-[var(--color-line)] bg-[var(--color-surface)]/50 text-[var(--color-subtext)] hover:bg-[var(--color-overlay-hover)] hover:text-[var(--color-text)]'
                  }`}
                >
                  {section.label}
                </a>
              );
            })}
          </div>
        </div>
      )}
    </header>

    {open && (
      <div
        aria-hidden="true"
        className="mobile-menu-scrim fixed inset-0 top-14 z-40 bg-black/50 md:hidden"
        onClick={() => {
          restoreFocusRef.current = true;
          setOpen(false);
        }}
      />
    )}

    {!open && (
      <nav aria-label="Quick sections" className="mobile-dock md:hidden">
        {DOCK_ITEMS.map(({ section, Icon }) => {
          const isActive = active === section.id;
          return (
            <a
              key={section.id}
              href={hrefFor(section)}
              aria-current={isActive ? 'page' : undefined}
              onClick={(e) => {
                if (section.kind === 'page') return;
                if (!isHomePath()) return;
                e.preventDefault();
                handleNav(section);
              }}
              className={`mobile-dock-item${isActive ? ' is-active' : ''}`}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{section.label}</span>
            </a>
          );
        })}
      </nav>
    )}
    </>
  );
}
