import { useMemo, useState } from 'react';
import { FolderGit2, Layers, Smartphone } from 'lucide-react';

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
  },
  {
    name: 'TimeBud',
    category: 'web',
    label: 'Web Application / Productivity',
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
    links: [
      { label: 'Backend repository', value: 'https://github.com/psyche-ee/manna-backend' },
      { label: 'Frontend repository', value: 'https://github.com/psyche-ee/manna-frontend' },
      { label: 'Live demo', value: '[URL unavailable]' },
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
    stack: ['React Native', 'Expo SDK 54', 'Firebase', 'Cloudinary', 'NativeWind', 'TypeScript'],
    focus: [
      'Cross-platform mobile development',
      'Firebase integration',
      'Cloud-based image management',
      'Mobile UI development',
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
  if (category === 'mobile') return <Smartphone size={18} className="text-[var(--color-accent)]" />;
  return <Layers size={18} className="text-[var(--color-accent)]" />;
}

export default function Projects() {
  const [active, setActive] = useState<FilterId>('all');
  const [expanded, setExpanded] = useState<string>('RestEase');

  const visible = useMemo(
    () => (active === 'all' ? projects : projects.filter((p) => p.category === active)),
    [active],
  );

  return (
    <div>
      <div className="animate-in mb-8 flex flex-wrap gap-2">
        {filters.map((filter) => {
          const isActive = active === filter.id;
          return (
            <button
              key={filter.id}
              type="button"
              onClick={() => setActive(filter.id)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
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
                className="flex w-full items-start justify-between gap-4 p-6 text-left sm:p-7"
                aria-expanded={isOpen}
                aria-controls={`project-${project.name}`}
              >
                <div className="min-w-0">
                  <div className="mb-3 flex flex-wrap items-center gap-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-line)] bg-[var(--color-surface-2)]">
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
                <span className="mt-1 hidden shrink-0 text-xs font-medium text-[var(--color-accent)] sm:inline-flex">
                  {isOpen ? 'Hide details' : 'View details'}
                </span>
              </button>

              {isOpen && (
                <div
                  id={`project-${project.name}`}
                  className="border-t border-[var(--color-line)] px-6 pb-6 pt-6 sm:px-7 sm:pb-7"
                >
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
                          className={`inline-flex flex-wrap items-baseline gap-x-2 gap-y-1 transition-colors ${
                            isPlaceholder
                              ? 'cursor-default text-[var(--color-subtle)]'
                              : 'text-[var(--color-muted)] hover:text-[var(--color-text)]'
                          }`}
                        >
                          <span className="font-medium text-[var(--color-subtext)]">{link.label}:</span>
                          <span
                            className={
                              isPlaceholder
                                ? ''
                                : 'text-[var(--color-accent)] underline decoration-[var(--color-accent-border)] underline-offset-4'
                            }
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
    </div>
  );
}
