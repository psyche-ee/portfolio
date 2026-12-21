import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Layers, Smartphone } from 'lucide-react';

type ProjectCategory = 'web' | 'mobile';

type ProjectLink = {
  label: string;
  value: string;
};

type Project = {
  name: string;
  category: ProjectCategory;
  label: string;
  type: string;
  description: string;
  features: string[];
  stack: string[];
  focus: string[];
  images: string[];
  links?: ProjectLink[];
  note?: string;
};

const DEFAULT_LINKS: ProjectLink[] = [
  { label: 'Repository', value: '[URL unavailable]' },
  { label: 'Live demo', value: '[URL unavailable]' },
];

const PLACEHOLDER_IMAGES = [
  '/images/projects/placeholder-1.svg',
  '/images/projects/placeholder-2.svg',
  '/images/projects/placeholder-3.svg',
];

const projects: Project[] = [
  {
    name: 'RestEase',
    category: 'web',
    label: 'Capstone Project / ERP',
    type: 'Collaborative academic capstone project',
    description:
      'RestEase is an Enterprise Resource Planning (ERP) system designed to streamline and manage the business operations of St. William Funeral Home. The system centralizes business processes, improves operational efficiency, and reduces manual administrative work through an integrated management platform.',
    features: [
      'Human Resource Information System (HRIS)',
      'Employee and payroll management',
      'Inventory and purchasing management',
      'Manufacturing and production management',
      'Employee requests and requisitions',
      'Transport and scheduling',
      'Client and funeral case management',
      'Payment and package management',
    ],
    stack: ['Laravel 12', 'PHP', 'React', 'TypeScript', 'Tailwind CSS v4', 'PostgreSQL', 'Laravel Sanctum'],
    focus: [
      'RESTful API development',
      'Database architecture and relationships',
      'Role-based access control',
      'Frontend and backend integration',
      'Financial and operational workflows',
    ],
    images: [
      '/images/projects/restease/restease1.png',
      '/images/projects/restease/restease2.png',
      '/images/projects/restease/restease3.png',
      '/images/projects/restease/restease4.png',
      '/images/projects/restease/restease5.png',
    ],
  },
  {
    name: 'TimeBud',
    category: 'mobile',
    label: 'Progressive Web Application / Productivity',
    type: 'Development project',
    description:
      'TimeBud is a time tracking and attendance management application designed to help users monitor working hours, breaks, and productivity. The project focuses on simplifying time tracking while providing useful information about work duration, attendance, and earnings.',
    features: [
      'Time-in and time-out tracking',
      'Break and overtime tracking',
      'Earnings calculation',
      'Attendance monitoring',
      'Time entry management',
      'Productivity insights',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Django', 'Django REST Framework', 'PostgreSQL'],
    focus: [
      'Backend API development',
      'Authentication and data validation',
      'Frontend and backend integration',
      'Time tracking logic',
    ],
    images: [
      '/images/projects/timebud/timebud1.jpg',
      '/images/projects/timebud/timebud2.jpg',
      '/images/projects/timebud/timebud3.jpg',
    ],
    links: [
      { label: 'Backend repository', value: 'https://github.com/psyche-ee/timebud-backend' },
      { label: 'Frontend repository', value: 'https://github.com/psyche-ee/timebud-frontend' },
      { label: 'Live demo', value: 'https://timebud-frontend.vercel.app/login' },
    ],
  },
  {
    name: 'ManNa',
    category: 'web',
    label: 'Web Application / Project Management',
    type: 'Personal development project',
    description:
      'ManNa is a project and task management application designed to help teams organize projects, manage tasks, and monitor progress through a centralized workspace. It follows a project-based access control approach where users can create projects, invite collaborators, and assign appropriate roles.',
    features: [
      'Project creation and management',
      'Project member invitations',
      'Project-level role-based access control',
      'Manager and Member roles',
      'Task creation and assignment',
      'Task progress monitoring',
      'Team collaboration',
    ],
    stack: [
      'C#',
      '.NET',
      'ASP.NET Core Web API',
      'Entity Framework Core',
      'PostgreSQL',
      'React',
      'TypeScript',
      'Vite',
      'Tailwind CSS v4',
    ],
    focus: [
      'RESTful API development',
      'Database design and migrations',
      'Authentication and authorization',
      'Project-based role management',
      'Frontend and backend integration',
    ],
    images: [
      '/images/projects/manna/manna1.png',
      '/images/projects/manna/manna2.png',
      '/images/projects/manna/manna3.png',
      '/images/projects/manna/manna4.png',
    ],
    links: [
      { label: 'Backend repository', value: 'https://github.com/psyche-ee/manna-backend' },
      { label: 'Frontend repository', value: 'https://github.com/psyche-ee/manna-frontend' },
      { label: 'Live demo', value: 'https://manna-frontend-pink.vercel.app/login' },
    ],
  },
  {
    name: 'EcoQuest',
    category: 'mobile',
    label: 'Client Project / Educational Web Game',
    type: 'Client-based project',
    description:
      'EcoQuest is an educational, nature-themed web game that teaches environmental conservation through interactive quizzes, mini-games, animal characters, and themed zones.',
    features: [
      'Interactive quizzes on environmental conservation',
      'Nature-themed mini-games',
      'Animal characters across themed zones',
      'Educational gameplay focused on conservation awareness',
      'Responsive, browser-based interface',
    ],
    stack: ['React 19', 'TypeScript', 'Vite', 'React Router DOM', 'Tailwind CSS 4'],
    focus: [
      'Client-based web development',
      'Responsive interface design',
      'Interactive game UI development',
      'Component-based frontend architecture',
    ],
    images: [
      '/images/projects/ecoquest/ecoquest1.jpg',
      '/images/projects/ecoquest/ecoquest2.jpg',
      '/images/projects/ecoquest/ecoquest3.jpg',
    ],
    links: [
      { label: 'Repository', value: 'https://github.com/psyche-ee/ecoquest' },
      { label: 'Live demo', value: 'https://ecoquest-vert.vercel.app' },
    ],
  },
  {
    name: 'PawPrint',
    category: 'web',
    label: 'Academic Project / Pet Web Application',
    type: 'Collaborative academic project (co-created)',
    description:
      'PawPrint is a pet-focused web application featuring secure photo storage, short-lived signed URLs, background image and flyer processing, location search, and an interactive public map.',
    features: [
      'Secure pet photo storage',
      'Short-lived signed URLs for protected media access',
      'Background image and flyer processing',
      'Location search for pet-related listings',
      'Interactive public map',
    ],
    stack: [
      'React 19',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'TanStack Query',
      'Axios',
      'Python 3.12',
      'Django 5.2',
      'Django REST Framework',
      'PostgreSQL 16',
      'Redis 7',
      'Celery',
      'Django Channels',
      'YOLO-World',
      'CLIP',
      'Pillow',
      'Leaflet',
      'OpenStreetMap',
      'Nominatim',
      'WeasyPrint',
      'Playwright',
      'QR Codes',
    ],
    focus: [
      'Collaborative full-stack development',
      'Secure media handling and signed URL access',
      'Background task processing',
      'AI-assisted image workflows',
      'Map-based location features',
    ],
    images: [
      '/images/projects/pawprint/pawprint1.jpg',
      '/images/projects/pawprint/pawprint2.jpg',
      '/images/projects/pawprint/pawprint3.jpg',
      '/images/projects/pawprint/pawprint4.jpg',
    ],
    links: [
      { label: 'Repository', value: 'https://github.com/bunokent/pawprint' },
    ],
  },
  {
    name: 'WedSnap',
    category: 'mobile',
    label: 'Mobile Application',
    type: 'Mobile application project',
    description:
      'WedSnap is a mobile application concept focused on wedding and event-related experiences. The application uses a modern, minimal interface and cloud-based services to support its mobile functionality.',
    features: [
      'Wedding and event-focused mobile experience',
      'Cloud-based image management',
      'Modern, minimal mobile interface',
      'Reusable component-based UI',
    ],
    stack: ['React Native', 'Expo SDK 58', 'Firebase', 'Cloudinary', 'NativeWind', 'TypeScript'],
    focus: [
      'Cross-platform mobile development',
      'Firebase integration',
      'Cloud-based image management',
      'Mobile UI development',
    ],
    images: [
      '/images/projects/wedsnap/wedsnap1.jpg',
      '/images/projects/wedsnap/wedsnap2.jpg',
      '/images/projects/wedsnap/wedsnap3.jpg',
      '/images/projects/wedsnap/wedsnap4.jpg',
      '/images/projects/wedsnap/wedsnap5.jpg',
    ],
    links: [
      { label: 'Repository', value: 'https://github.com/psyche-ee/WedSnap' },
    ],
  },
];

const FEATURED_PROJECTS = ['RestEase', 'ManNa', 'EcoQuest'] as const;

const filters = [
  { id: 'all', label: 'All Projects' },
  { id: 'web', label: 'Web' },
  { id: 'mobile', label: 'Mobile' },
] as const;

type FilterId = (typeof filters)[number]['id'];

function ProjectIcon({ category }: { category: ProjectCategory }) {
  if (category === 'mobile') return <Smartphone size={18} className="text-[var(--color-accent)]" />;
  return <Layers size={18} className="text-[var(--color-accent)]" />;
}

function ProjectPreview({
  images,
  category,
  name,
}: {
  images: string[];
  category: ProjectCategory;
  name: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const timerRef = useRef<number | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);

  const stop = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const start = () => {
    if (images.length <= 1 || prefersReducedMotion()) return;
    stop();
    timerRef.current = window.setInterval(() => {
      setActiveIndex((i) => (i + 1) % images.length);
    }, 1400);
  };

  useEffect(() => () => stop(), []);

  const handleEnter = () => {
    setIsHovering(true);
    if (images.length > 1 && !prefersReducedMotion()) {
      setActiveIndex((i) => (i + 1) % images.length);
      start();
    }
  };

  const handleLeave = () => {
    setIsHovering(false);
    stop();
    setActiveIndex(0);
  };

  const isMobile = category === 'mobile';

  return (
    <div className="mb-8">
      <p className="mb-4 text-xs font-semibold tracking-[0.12em] uppercase text-[var(--color-heading)]">
        Preview
      </p>
      <div
        ref={frameRef}
        className={`mx-auto outline-none ${isMobile ? 'max-w-[220px] sm:max-w-[260px]' : 'max-w-3xl'}`}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        onFocus={handleEnter}
        onBlur={(e) => {
          if (!frameRef.current?.contains(e.relatedTarget as Node | null)) handleLeave();
        }}
        tabIndex={0}
        role="group"
        aria-roledescription="image carousel"
        aria-label={`${name} preview images. Hover or focus to slide through previews.`}
      >
        {isMobile ? (
          <div className="rounded-[2rem] border border-[var(--color-line)] bg-[var(--color-surface-2)] p-2">
            <div className="relative aspect-[9/19] overflow-hidden rounded-[1.45rem] border border-[var(--color-line)]/80 bg-[var(--color-bg-2)]">
              <div
                className="pointer-events-none absolute left-1/2 top-2 z-10 h-1.5 w-14 -translate-x-1/2 rounded-full bg-[var(--color-line-strong)]/45"
                aria-hidden="true"
              />
              {images.map((src, i) => (
                <img
                  key={src}
                  src={src}
                  alt={`${name} screen ${i + 1} of ${images.length}`}
                  loading="lazy"
                  draggable={false}
                  className={`absolute inset-0 h-full w-full object-cover transition-all duration-500 ease-out motion-reduce:transition-none ${
                    i === activeIndex ? 'translate-x-0 opacity-100' : 'translate-x-3 opacity-0'
                  }`}
                />
              ))}
            </div>
          </div>
        ) : (
          <div>
            <div className="rounded-t-xl border border-b-0 border-[var(--color-line)] bg-[var(--color-surface-2)] p-2 sm:p-3">
              <div className="flex items-center gap-1.5 px-1 pb-2" aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-[var(--color-line-strong)]/60" />
                <span className="h-2 w-2 rounded-full bg-[var(--color-line-strong)]/40" />
                <span className="h-2 w-2 rounded-full bg-[var(--color-line-strong)]/40" />
              </div>
              <div className="relative aspect-[16/10] overflow-hidden rounded-md border border-[var(--color-line)]/80 bg-[var(--color-bg-2)]">
                {images.map((src, i) => (
                  <img
                    key={src}
                    src={src}
                    alt={`${name} screen ${i + 1} of ${images.length}`}
                    loading="lazy"
                    draggable={false}
                    className={`absolute inset-0 h-full w-full object-cover transition-all duration-500 ease-out motion-reduce:transition-none ${
                      i === activeIndex ? 'translate-x-0 opacity-100' : 'translate-x-3 opacity-0'
                    }`}
                  />
                ))}
              </div>
            </div>
            <div className="relative mx-auto h-3 w-[98%] rounded-b-lg border border-t-0 border-[var(--color-line)] bg-[var(--color-surface)]">
              <div className="absolute left-1/2 top-1 h-1 w-14 -translate-x-1/2 rounded-full bg-[var(--color-line-strong)]/50" />
            </div>
            <div className="mx-auto h-1.5 w-[22%] rounded-b-md bg-[var(--color-line)]/60" />
          </div>
        )}

        <div className="mt-3 flex items-center justify-center gap-2">
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Show ${name} preview ${i + 1}`}
              aria-pressed={i === activeIndex}
              onClick={() => {
                stop();
                setActiveIndex(i);
              }}
              className={`h-2.5 rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] motion-reduce:transition-none ${
                i === activeIndex
                  ? 'w-6 bg-[var(--color-accent)]'
                  : 'w-2.5 bg-[var(--color-line-strong)]/60 hover:bg-[var(--color-line-strong)]'
              }`}
            />
          ))}
        </div>
        <p className="mt-2 text-center text-[11px] tracking-wide text-[var(--color-faint)]">
          <span className="hidden sm:inline">{isHovering ? 'Sliding through previews' : 'Hover to slide previews'}</span>
          <span className="sm:hidden">{isHovering ? 'Sliding through previews' : 'Tap dots to preview'}</span>
        </p>
      </div>
    </div>
  );
}

export default function Projects({ featuredOnly = false }: { featuredOnly?: boolean }) {
  const [active, setActive] = useState<FilterId>('all');
  const [expanded, setExpanded] = useState<string>('RestEase');

  const visible = useMemo(() => {
    const base = featuredOnly
      ? FEATURED_PROJECTS.map((name) => projects.find((project) => project.name === name)).filter(
          (project): project is Project => Boolean(project),
        )
      : projects;

    return active === 'all' ? base : base.filter((project) => project.category === active);
  }, [active, featuredOnly]);

  useEffect(() => {
    if (expanded && !visible.some((project) => project.name === expanded)) {
      setExpanded('');
    }
  }, [expanded, visible]);

  return (
    <div>
      {!featuredOnly && (
        <div className="animate-in mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter projects">
          {filters.map((filter) => {
            const isActive = active === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActive(filter.id)}
                className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-5 py-2.5 text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] ${
                  isActive
                    ? 'bg-[var(--color-accent)] text-[var(--color-on-accent)]'
                    : 'border border-[var(--color-line)] bg-[var(--color-surface)]/60 text-[var(--color-muted)] hover:border-[var(--color-line-strong)] hover:text-[var(--color-text)]'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid gap-6">
        {visible.map((project, index) => {
          const isOpen = expanded === project.name;
          return (
            <article
              key={project.name}
              style={{ animationDelay: `${index * 60}ms` }}
              className="card hover-lift project-card"
            >
              <button
                type="button"
                onClick={() => setExpanded(isOpen ? '' : project.name)}
                className="flex w-full items-start justify-between gap-4 p-6 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--color-accent)] sm:p-7"
                aria-expanded={isOpen}
                aria-controls={isOpen ? `project-${project.name}` : undefined}
              >
                <div className="min-w-0">
                  <div className="mb-3 flex flex-wrap items-center gap-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-line)] bg-[var(--color-surface-2)]" aria-hidden="true">
                      <ProjectIcon category={project.category} />
                    </span>
                    <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[var(--color-accent)]">
                      {project.label}
                    </p>
                  </div>
                  <h3 className="font-display text-2xl font-bold tracking-tight text-[var(--color-text)]">
                    {project.name}
                  </h3>
                  <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--color-muted)] sm:text-base">
                    {project.description}
                  </p>
                  <p className="mt-4 text-xs font-medium tracking-wide text-[var(--color-subtle)]">
                    {project.type}
                  </p>
                </div>
                <span className="mt-1 inline-flex shrink-0 items-center gap-2 text-xs font-medium text-[var(--color-accent)]">
                  <span className="hidden sm:inline">{isOpen ? 'Hide details' : 'View details'}</span>
                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </span>
              </button>

              {isOpen && (
                <div
                  id={`project-${project.name}`}
                  className="border-t border-[var(--color-line)] px-6 pb-6 pt-6 sm:px-7 sm:pb-7"
                >
                  <ProjectPreview images={project.images} category={project.category} name={project.name} />
                  <div className="grid gap-8 lg:grid-cols-2">
                    <div>
                      <h4 className="text-sm font-semibold tracking-[0.12em] uppercase text-[var(--color-heading)]">
                        Key features
                      </h4>
                      <ul className="mt-4 space-y-3">
                        {project.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-3 text-sm leading-7 text-[var(--color-muted)]">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-accent)]"></span>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-6">
                      <div>
                        <h4 className="text-sm font-semibold tracking-[0.12em] uppercase text-[var(--color-heading)]">
                          Technology stack
                        </h4>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {project.stack.map((item) => (
                            <span
                              key={item}
                              className="rounded-full border border-[var(--color-line-strong)] bg-[var(--color-surface-2)] px-3 py-1.5 text-xs font-medium text-[var(--color-subtext)]"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-sm font-semibold tracking-[0.12em] uppercase text-[var(--color-heading)]">
                          Development focus
                        </h4>
                        <ul className="mt-4 space-y-2">
                          {project.focus.map((item) => (
                            <li key={item} className="flex items-start gap-3 text-sm leading-7 text-[var(--color-muted)]">
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-accent-hover)]/80"></span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {project.note && (
                    <p className="mt-6 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface-2)]/70 px-4 py-4 text-sm leading-7 text-[var(--color-subtext)]">
                      <span className="font-medium text-[var(--color-heading)]">Note: </span>
                      {project.note}
                    </p>
                  )}

                  <div className="mt-6 flex flex-col items-start gap-2 border-t border-[var(--color-line)] pt-5 text-sm">
                    {(project.links ?? DEFAULT_LINKS).map((link) => {
                      const isUrl = /^https?:\/\//i.test(link.value);
                      const isPlaceholder = !isUrl;

                      return (
                        <a
                          key={link.label}
                          href={isUrl ? link.value : '#'}
                          target={isUrl ? '_blank' : undefined}
                          rel={isUrl ? 'noreferrer noopener' : undefined}
                          onClick={isPlaceholder ? (event) => event.preventDefault() : undefined}
                          aria-disabled={isPlaceholder || undefined}
                          tabIndex={isPlaceholder ? -1 : undefined}
                          className={`inline-flex min-h-11 flex-wrap items-center gap-x-2 gap-y-1 rounded-sm py-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] ${
                            isPlaceholder
                              ? 'cursor-default text-[var(--color-subtle)]'
                              : 'text-[var(--color-muted)] hover:text-[var(--color-text)]'
                          }`}
                        >
                          <span className="font-medium text-[var(--color-subtext)]">{link.label}:</span>
                          <span
                            className={`[overflow-wrap:anywhere] ${
                              isPlaceholder
                                ? ''
                                : 'text-[var(--color-accent)] underline decoration-[var(--color-accent-border)] underline-offset-4'
                            }`}
                          >
                            {link.value}
                          </span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {featuredOnly && (
        <div className="mt-10 flex justify-center">
          <a
            href="/projects"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[var(--color-line)] bg-[var(--color-overlay)] px-6 py-3 text-sm font-semibold text-[var(--color-text)] transition-all hover:-translate-y-0.5 hover:border-[var(--color-line-strong)] hover:bg-[var(--color-overlay-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
          >
            View more projects
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      )}
    </div>
  );
}
