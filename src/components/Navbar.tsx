import { useEffect, useRef, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';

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
  { id: 'projects', label: 'Projects', href: '#projects', showInNav: true, kind: 'hash' },
  { id: 'github', label: 'GitHub', href: '#github', showInNav: true, kind: 'hash' },
  { id: 'education', label: 'Education', href: '#education', showInNav: true, kind: 'hash' },
  { id: 'contact', label: 'Contact', href: '#contact', showInNav: true, kind: 'hash' },
];

const NAV_SECTIONS = SECTIONS.filter((section) => section.showInNav);
const HOME_SECTION = SECTIONS.find((section) => section.id === 'home')!;
const CONTACT_SECTION = SECTIONS.find((section) => section.id === 'contact')!;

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

  useEffect(() => {
    if (!isHomePath()) {
      const match = SECTIONS.find((s) => s.kind === 'page' && window.location.pathname.startsWith(s.href));
      if (match) {
        activeRef.current = match.id;
        setActive(match.id);
      } else if (window.location.pathname.startsWith('/projects')) {
        activeRef.current = 'projects';
        setActive('projects');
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

      for (const section of SECTIONS) {
        if (section.id === 'home') continue;
        const element = document.getElementById(section.id);
        if (element && element.getBoundingClientRect().top <= 120) {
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
    restoreFocusRef.current = true;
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
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-[var(--color-line)]/80 bg-[var(--color-bg)]/88 backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.12)]'
          : 'bg-transparent'
      }`}
    >
      <nav aria-label="Primary" className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 sm:px-8 lg:px-10">
        <a
          href="/"
          className="font-display text-lg font-bold tracking-tight text-[var(--color-text)]"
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

        <div className="hidden items-center gap-8 md:flex">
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
            Let's talk
          </a>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {themeButton()}
          <button
            ref={menuToggleRef}
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--color-line)] text-[var(--color-text)]"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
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
          className="max-h-[calc(100dvh-72px)] overflow-y-auto overscroll-contain border-t border-[var(--color-line)]/80 bg-[var(--color-bg)]/96 px-5 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur-xl md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_SECTIONS.map((section) => {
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
                  className={`rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                      : 'text-[var(--color-subtext)] hover:bg-[var(--color-overlay-hover)] hover:text-[var(--color-text)]'
                  }`}
                >
                  {section.label}
                </a>
              );
            })}
            <a
              href={hrefFor(CONTACT_SECTION)}
              onClick={(e) => {
                restoreFocusRef.current = true;
                setOpen(false);
                if (!isHomePath()) return;
                e.preventDefault();
                handleNav(CONTACT_SECTION);
              }}
              className="mt-2 inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--color-accent)] px-4 py-2.5 text-sm font-semibold text-[var(--color-on-accent)]"
            >
              Let's talk
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
