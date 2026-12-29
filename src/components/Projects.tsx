import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Layers, Smartphone } from 'lucide-react';

type ProjectCategory = 'web' | 'mobile';

type ProjectLink = {
  label: string;
  value: string;
};

type ProjectImage = {
  src: string;
  label: string;
};

type Project = {
  name: string;
  category: ProjectCategory;
  label: string;
  type: string;
  status: string;
  date: string;
  description: string;
  features: string[];
  stack: string[];
  focus: string[];
  images: ProjectImage[];
  links?: ProjectLink[];
  note?: string;
};

const DEFAULT_LINKS: ProjectLink[] = [
  { label: 'Repository', value: '[URL unavailable]' },
  { label: 'Live demo', value: '[URL unavailable]' },
];

const projects: Project[] = [
  {
    name: 'RestEase',
    category: 'web',
    label: 'Capstone Project / ERP',
    type: 'Collaborative academic capstone project',
    status: 'Completed',
    date: '2024 - 2025',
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
      { src: '/images/projects/restease/restease1.png', label: 'Dashboard' },
      { src: '/images/projects/restease/restease2.png', label: 'HRIS Module' },
      { src: '/images/projects/restease/restease3.png', label: 'Inventory & Purchasing' },
      { src: '/images/projects/restease/restease4.png', label: 'Funeral Case Management' },
      { src: '/images/projects/restease/restease5.png', label: 'Scheduling & Transport' },
    ],
    links: [
      { label: 'Backend repository', value: 'https://github.com/bunokent/restease-backend' },
      { label: 'Frontend repository', value: 'https://github.com/bunokent/restease-frontend' },
    ],
  },
  {
    name: 'TimeBud',
    category: 'mobile',
    label: 'Progressive Web App / Productivity',
    type: 'Personal development project',
    status: 'Live',
    date: '2025',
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
      { src: '/images/projects/timebud/timebud1.jpg', label: 'Time Tracking' },
      { src: '/images/projects/timebud/timebud2.jpg', label: 'Attendance Log' },
      { src: '/images/projects/timebud/timebud3.jpg', label: 'Earnings Summary' },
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
    status: 'Live',
    date: '2025',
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
      'ASP .NET Core Web API (.NET 10)',
      'Entity Framework Core',
      'PostgreSQL',
      'React 19',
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
      { src: '/images/projects/manna/manna1.png', label: 'Project Board' },
      { src: '/images/projects/manna/manna2.png', label: 'Task Management' },
      { src: '/images/projects/manna/manna3.png', label: 'Team Workspace' },
      { src: '/images/projects/manna/manna4.png', label: 'Project Details' },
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
    status: 'Live',
    date: '2025',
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
      { src: '/images/projects/ecoquest/ecoquest1.jpg', label: 'Home Screen' },
      { src: '/images/projects/ecoquest/ecoquest2.jpg', label: 'Quiz Gameplay' },
      { src: '/images/projects/ecoquest/ecoquest3.jpg', label: 'Mini Game' },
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
    status: 'Completed',
    date: '2024',
    description:
      'PawPrint is a pet-focused web application designed to help users report lost and found pets and discover pets available for adoption. It features location-based listings, an interactive public map, secure photo storage, and automated image and flyer processing.',
    features: [
      'Lost and found pet listings',
      'Pet adoption listings',
      'Location-based pet discovery',
      'Interactive public map',
      'Secure pet photo storage using short-lived signed URLs',
      'Background image and flyer processing',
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
      { src: '/images/projects/pawprint/pawprint1.jpg', label: 'Pet Listings' },
      { src: '/images/projects/pawprint/pawprint2.jpg', label: 'Map View' },
      { src: '/images/projects/pawprint/pawprint3.jpg', label: 'Pet Details' },
      { src: '/images/projects/pawprint/pawprint4.jpg', label: 'Report Form' },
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
    status: 'Completed',
    date: '2025',
    description:
      'WedSnap is a mobile application designed to centralize wedding photo uploads, allowing guests to contribute and share event photos in one place. It uses invite-code-based guest onboarding and cloud services for convenient photo storage and management.',
    features: [
      'Centralized wedding photo uploads',
      'Invite-code-based guest onboarding',
      'Wedding event details',
      'Cloud-based photo storage and management',
      'Cross-platform mobile experience',
    ],
    stack: ['React Native', 'Expo SDK 58', 'Firebase', 'Cloudinary', 'NativeWind', 'TypeScript'],
    focus: [
      'Cross-platform mobile development',
      'Firebase integration',
      'Cloud-based image management',
      'Mobile UI development',
    ],
    images: [
      { src: '/images/projects/wedsnap/wedsnap1.jpg', label: 'Event Home' },
      { src: '/images/projects/wedsnap/wedsnap2.jpg', label: 'Photo Gallery' },
      { src: '/images/projects/wedsnap/wedsnap3.jpg', label: 'Upload Screen' },
      { src: '/images/projects/wedsnap/wedsnap4.jpg', label: 'Event Details' },
      { src: '/images/projects/wedsnap/wedsnap5.jpg', label: 'Guest View' },
    ],
    links: [
      { label: 'Repository', value: 'https://github.com/psyche-ee/WedSnap' },
    ],
  },
];

const filters = [
  { id: 'all', label: 'All Projects' },
  { id: 'web', label: 'Web' },
  { id: 'mobile', label: 'Mobile' },
] as const;

type FilterId = (typeof filters)[number]['id'];

function ProjectIcon({ category }: { category: ProjectCategory }) {
  if (category === 'mobile') return <Smartphone size={18} className="text-[var(--color-text)]" />;
  return <Layers size={18} className="text-[var(--color-text)]" />;
}

function KeyFeatures({ id, items }: { id: string; items: string[] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="mt-5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={id}
        className="group inline-flex min-h-11 items-center gap-2 rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
      >
        <h4 className="text-sm font-semibold tracking-[0.12em] uppercase text-[var(--color-heading)]">
          Key features
        </h4>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium tracking-wide text-[var(--color-muted)] transition-colors group-hover:text-[var(--color-text)]">
          <span>{open ? 'Hide' : 'Show'}</span>
          <ChevronDown
            size={14}
            aria-hidden="true"
            className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          />
        </span>
      </button>

      {open && (
        <ul id={id} className="mt-4 space-y-3">
          {items.map((item) => (
            <li key={item} className="flex items-start gap-3 text-sm leading-7 text-[var(--color-muted)]">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-muted)]"></span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ProjectPreview({
  images,
  category,
  name,
}: {
  images: ProjectImage[];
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
  const activeImage = images[activeIndex];

  return (
    <div className="mb-8">
      <div
        ref={frameRef}
        className={`mx-auto outline-none ${isMobile ? 'max-w-[180px] sm:max-w-[210px] lg:max-w-[280px] xl:max-w-[300px]' : 'max-w-lg lg:max-w-none'}`}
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
              {images.map((image, i) => (
                <img
                  key={image.src}
                  src={image.src}
                  alt={`${name} - ${image.label} (${i + 1} of ${images.length})`}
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
                {images.map((image, i) => (
                  <img
                    key={image.src}
                    src={image.src}
                    alt={`${name} - ${image.label} (${i + 1} of ${images.length})`}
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
                  ? 'w-6 bg-[var(--color-text)]'
                  : 'w-2.5 bg-[var(--color-line-strong)]/60 hover:bg-[var(--color-line-strong)]'
              }`}
            />
          ))}
        </div>
        <p className="mt-2 text-center text-[11px] tracking-wide text-[var(--color-faint)]">
          <span className="font-medium text-[var(--color-muted)]">{activeImage.label}</span>
          <span className="mx-1.5 text-[var(--color-line-strong)]">/</span>
          <span>
            {activeIndex + 1} of {images.length}
          </span>
        </p>
        <p className="mt-1 text-center text-[11px] tracking-wide text-[var(--color-faint)]">
          <span className="hidden sm:inline">{isHovering ? 'Sliding through previews' : 'Hover to slide previews'}</span>
          <span className="sm:hidden">{isHovering ? 'Sliding through previews' : 'Tap dots to preview'}</span>
        </p>
      </div>
    </div>
  );
}

export default function Projects() {
  const [active, setActive] = useState<FilterId>('all');

  const visible = useMemo(() => {
    return active === 'all' ? projects : projects.filter((project) => project.category === active);
  }, [active]);

  return (
    <div>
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

      <div className="grid gap-6">
        {visible.map((project, index) => (
          <article
            key={project.name}
            style={{ animationDelay: `${index * 60}ms` }}
            className="card hover-lift project-card"
          >
            <div className="lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start lg:gap-x-8">
              <div className="p-6 sm:p-7">
                <div className="min-w-0">
                  <div className="mb-3 flex flex-wrap items-center gap-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-line)] bg-[var(--color-surface-2)]" aria-hidden="true">
                      <ProjectIcon category={project.category} />
                    </span>
                    <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[var(--color-muted)]">
                      {project.label}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <h3 className="font-display text-2xl font-bold tracking-tight text-[var(--color-text)]">
                      {project.name}
                    </h3>
                    <span className="inline-flex items-center rounded-full border border-[var(--color-line-strong)] bg-[var(--color-surface-2)] px-2.5 py-1 text-[11px] font-semibold tracking-wide uppercase text-[var(--color-subtext)]">
                      {project.status}
                    </span>
                  </div>
                  <p className="mt-2 text-xs font-medium tracking-wide text-[var(--color-subtle)]">
                    {project.type} <span className="mx-1.5 text-[var(--color-line-strong)]">/</span> {project.date}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.stack.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-[var(--color-line)] bg-[var(--color-surface-2)] px-3 py-1.5 text-xs font-medium text-[var(--color-subtext)]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                  <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--color-muted)] sm:text-base">
                    {project.description}
                  </p>
                  <KeyFeatures id={`project-${project.name}-features`} items={project.features} />
                </div>
              </div>

              <div className="border-t border-[var(--color-line)] px-6 pt-6 sm:px-7 lg:col-start-2 lg:row-start-1 lg:border-t-0 lg:px-0 lg:pr-7 lg:pt-7">
                <ProjectPreview images={project.images} category={project.category} name={project.name} />
              </div>

              <div className="px-6 pb-6 sm:px-7 sm:pb-7 lg:col-span-2">
                <div className="lg:border-t lg:border-[var(--color-line)] lg:pt-6">
                  {project.note && (
                    <p className="mt-6 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface-2)]/70 px-4 py-4 text-sm leading-7 text-[var(--color-subtext)] lg:mt-0">
                      <span className="font-medium text-[var(--color-heading)]">Note: </span>
                      {project.note}
                    </p>
                  )}

                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--color-line)] pt-5">
                    {(project.links ?? DEFAULT_LINKS).map((link) => {
                      const isUrl = /^https?:\/\//i.test(link.value);
                      const baseClass =
                        'inline-flex min-h-11 items-center justify-center rounded-full px-5 py-2.5 text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]';

                      if (isUrl) {
                        return (
                          <a
                            key={link.label}
                            href={link.value}
                            target="_blank"
                            rel="noreferrer noopener"
                            className={`${baseClass} border border-[var(--color-line)] bg-[var(--color-surface)]/60 text-[var(--color-text)] hover:-translate-y-0.5 hover:border-[var(--color-line-strong)] hover:bg-[var(--color-overlay-hover)]`}
                          >
                            {link.label}
                          </a>
                        );
                      }

                      return (
                        <button
                          key={link.label}
                          type="button"
                          disabled
                          className={`${baseClass} cursor-not-allowed border border-[var(--color-line)] bg-[var(--color-surface)]/40 text-[var(--color-subtle)] opacity-70`}
                        >
                          {link.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
