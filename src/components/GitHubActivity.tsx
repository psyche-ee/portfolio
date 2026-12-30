import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, BookMarked, ChevronDown, Clock3, Code2, GitFork, Star } from 'lucide-react';
import { siteConfig } from '../config/site';

type ContributionDay = {
  date: string;
  count: number;
  level: number;
};

type ContributionsResponse = {
  total: {
    lastYear?: number;
  };
  contributions?: ContributionDay[];
};

type Repo = {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  archived: boolean;
  pushed_at: string;
  homepage: string | null;
  topics?: string[];
};

type GitHubEvent = {
  id: string;
  type: string;
  repo: { name: string };
  created_at: string;
  payload?: {
    action?: string;
    ref_type?: string;
    size?: number;
    commits?: Array<{ message?: string }>;
    pull_request?: { title?: string };
    issue?: { title?: string };
  };
};

const LEVEL_MIXES = [0, 18, 38, 62, 100];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS: Array<[number, string, number]> = [
  [1, 'Mon', 40],
  [3, 'Wed', 64],
  [5, 'Fri', 88],
];

const levelFill = (level: number) =>
  level === 0
    ? 'var(--color-chart-blank)'
    : `color-mix(in srgb, var(--color-accent) ${LEVEL_MIXES[level]}%, var(--color-surface-2))`;

function formatDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function relativeTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `${Math.max(1, minutes)}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

function eventLabel(event: GitHubEvent) {
  const repo = event.repo.name.replace(`${siteConfig.githubUsername}/`, '');
  switch (event.type) {
    case 'PushEvent': {
      const count = event.payload?.commits?.length ?? event.payload?.size ?? 0;
      return { action: `Pushed ${count || ''} commit${count === 1 ? '' : 's'}`.trim(), target: repo };
    }
    case 'CreateEvent':
      return { action: `Created ${event.payload?.ref_type || 'resource'}`, target: repo };
    case 'PullRequestEvent':
      return { action: `${capitalize(event.payload?.action || 'updated')} pull request`, target: repo };
    case 'IssuesEvent':
      return { action: `${capitalize(event.payload?.action || 'updated')} issue`, target: repo };
    case 'WatchEvent':
      return { action: 'Starred', target: repo };
    case 'ForkEvent':
      return { action: 'Forked', target: repo };
    case 'PullRequestReviewEvent':
      return { action: 'Reviewed pull request', target: repo };
    case 'IssueCommentEvent':
      return { action: 'Commented on issue', target: repo };
    default:
      return { action: event.type.replace(/Event$/, ''), target: repo };
  }
}

function capitalize(value: string) {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : value;
}

function repoTech(repo: Repo) {
  const items: string[] = [];
  if (repo.language) items.push(repo.language);
  for (const topic of repo.topics ?? []) {
    if (items.length >= 4) break;
    const label = topic.trim();
    if (!label) continue;
    const normalized = label.toLowerCase();
    if (items.some((i) => i.toLowerCase() === normalized)) continue;
    items.push(label);
  }
  return items.slice(0, 4);
}

export default function GitHubActivity() {
  const [totalContributions, setTotalContributions] = useState<number | null>(null);
  const [days, setDays] = useState<ContributionDay[]>([]);
  const [repos, setRepos] = useState<Repo[]>([]);
  const [events, setEvents] = useState<GitHubEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [repoError, setRepoError] = useState('');
  const [showAllRepos, setShowAllRepos] = useState(false);
  const [showAllActivity, setShowAllActivity] = useState(false);
  const chartScrollerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        setError('');
        setRepoError('');

        const [contribRes, reposRes, eventsRes] = await Promise.allSettled([
          fetch(`https://github-contributions-api.jogruber.de/v4/${siteConfig.githubUsername}?y=last`, {
            signal: controller.signal,
          }),
          fetch(`https://api.github.com/users/${siteConfig.githubUsername}/repos?sort=updated&per_page=100`, {
            signal: controller.signal,
            headers: { Accept: 'application/vnd.github+json' },
          }),
          fetch(`https://api.github.com/users/${siteConfig.githubUsername}/events/public?per_page=20`, {
            signal: controller.signal,
            headers: { Accept: 'application/vnd.github+json' },
          }),
        ]);

        if (contribRes.status === 'fulfilled') {
          if (!contribRes.value.ok) throw new Error('Unable to load contributions.');
          const data = (await contribRes.value.json()) as ContributionsResponse;
          const lastYear = data.total?.lastYear;
          if (typeof lastYear !== 'number') throw new Error('Unable to load contributions.');
          setTotalContributions(lastYear);
          setDays(Array.isArray(data.contributions) ? data.contributions : []);
        } else if (!(contribRes.reason instanceof DOMException && contribRes.reason.name === 'AbortError')) {
          setError('Unable to load contributions right now.');
        }

        if (reposRes.status === 'fulfilled') {
          if (reposRes.value.ok) {
            const data = (await reposRes.value.json()) as Repo[];
            setRepos(Array.isArray(data) ? data : []);
          } else {
            setRepoError('Unable to load repositories right now.');
          }
        } else if (!(reposRes.reason instanceof DOMException && reposRes.reason.name === 'AbortError')) {
          setRepoError('Unable to load repositories right now.');
        }

        if (eventsRes.status === 'fulfilled' && eventsRes.value.ok) {
          const data = (await eventsRes.value.json()) as GitHubEvent[];
          setEvents(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Unable to load GitHub activity.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, []);

  const weeks = useMemo(() => {
    if (days.length === 0) return [];
    const first = new Date(`${days[0].date}T00:00:00Z`);
    const start = new Date(first);
    start.setUTCDate(start.getUTCDate() - first.getUTCDay());
    const grouped: Array<Array<ContributionDay | undefined>> = [];
    days.forEach((day) => {
      const date = new Date(`${day.date}T00:00:00Z`);
      const week = Math.floor((date.getTime() - start.getTime()) / 604_800_000);
      const row = date.getUTCDay();
      if (!grouped[week]) grouped[week] = [];
      grouped[week][row] = day;
    });
    return grouped;
  }, [days]);

  const monthLabels = useMemo(() => {
    const labels: Array<{ column: number; label: string }> = [];
    let lastMonth = -1;
    weeks.forEach((week, column) => {
      const firstDay = week.find(Boolean);
      if (!firstDay) return;
      const month = Number(firstDay.date.slice(5, 7)) - 1;
      if (month === lastMonth) return;
      lastMonth = month;
      labels.push({ column, label: MONTHS[month] });
    });
    return labels;
  }, [weeks]);

  const featuredRepos = useMemo(() => {
    return [...repos]
      .filter((repo) => !repo.fork && !repo.archived)
      .sort((a, b) => {
        if (b.stargazers_count !== a.stargazers_count) return b.stargazers_count - a.stargazers_count;
        return new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime();
      })
      .slice(0, 6);
  }, [repos]);

  const recentActivity = useMemo(() => {
    const seen = new Set<string>();
    const items: Array<{ id: string; action: string; target: string; when: string; date: string; url: string }> = [];
    for (const event of events) {
      const { action, target } = eventLabel(event);
      const key = `${action}-${target}-${event.created_at.slice(0, 10)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      items.push({
        id: event.id,
        action,
        target,
        when: relativeTime(event.created_at),
        date: formatDate(event.created_at),
        url: `https://github.com/${event.repo.name}`,
      });
      if (items.length >= 6) break;
    }
    return items;
  }, [events]);

  const chartUnavailable = !loading && (Boolean(error) || days.length === 0);

  useEffect(() => {
    const scroller = chartScrollerRef.current;
    if (!scroller || loading || weeks.length === 0) return;
    if (window.matchMedia('(max-width: 767px)').matches) {
      scroller.scrollLeft = scroller.scrollWidth - scroller.clientWidth;
    }
  }, [loading, weeks.length]);

  return (
    <div className="gh-root space-y-6">
      <div className="gh-card card p-6 sm:p-7">
        <div className="gh-profile-head flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold tracking-[0.12em] uppercase text-[var(--color-heading)]">
              GitHub profile
            </p>
            <p className="gh-card-sub mt-2 max-w-2xl text-sm leading-7 text-[var(--color-muted)]">
              Public work, repositories, and recent development activity.
            </p>
          </div>
          <a
            href={siteConfig.githubProfileUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="gh-profile-link inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-[var(--color-line)] bg-[var(--color-surface)]/60 px-5 py-2.5 text-sm font-medium text-[var(--color-text)] transition-all hover:-translate-y-0.5 hover:border-[var(--color-line-strong)] hover:bg-[var(--color-overlay-hover)]"
          >
            <Code2 size={16} />
            github.com/{siteConfig.githubUsername}
            <ArrowUpRight size={15} />
          </a>
        </div>

        <div className="gh-metrics mt-6 grid gap-4 border-t border-[var(--color-line)] pt-6 sm:grid-cols-3">
          <div>
            <p className="gh-metric-label text-xs font-semibold tracking-[0.12em] uppercase text-[var(--color-muted)]">Contributions</p>
            <p className="gh-metric-value mt-2 font-display text-2xl font-bold tabular-nums text-[var(--color-text)]">
              {loading ? '—' : totalContributions?.toLocaleString('en-US') ?? '—'}
            </p>
            <p className="gh-metric-sub mt-1 text-sm text-[var(--color-muted)]">in the past year</p>
          </div>
          <div>
            <p className="gh-metric-label text-xs font-semibold tracking-[0.12em] uppercase text-[var(--color-muted)]">
              <span className="m-hide">Public repositories</span>
              <span className="m-only-inline">Public repos</span>
            </p>
            <p className="gh-metric-value mt-2 font-display text-2xl font-bold tabular-nums text-[var(--color-text)]">
              {loading ? '—' : repos.length || '—'}
            </p>
            <p className="gh-metric-sub mt-1 text-sm text-[var(--color-muted)]">on GitHub</p>
          </div>
          <div>
            <p className="gh-metric-label text-xs font-semibold tracking-[0.12em] uppercase text-[var(--color-muted)]">Featured here</p>
            <p className="gh-metric-value mt-2 font-display text-2xl font-bold tabular-nums text-[var(--color-text)]">
              {loading ? '—' : featuredRepos.length || '—'}
            </p>
            <p className="gh-metric-sub mt-1 text-sm text-[var(--color-muted)]">selected repositories</p>
          </div>
        </div>

        <div className="gh-graph-section mt-6 border-t border-[var(--color-line)] pt-6">
          <div className="gh-graph-head flex items-center justify-between gap-4">
            <p className="text-sm font-semibold tracking-[0.12em] uppercase text-[var(--color-heading)]">
              Contribution graph
            </p>
            <p className="text-xs text-[var(--color-muted)]">Last 12 months</p>
          </div>

          <div
            ref={chartScrollerRef}
            className="gh-chart-scroller mt-4 overflow-x-auto rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
            tabIndex={0}
            role="region"
            aria-label="Scrollable GitHub contribution graph"
          >
            <div className="min-w-[640px]">
              {loading ? (
                <div
                  className="h-[104px] animate-pulse rounded-lg border border-[var(--color-line)] bg-[var(--color-surface-2)]/40 p-3"
                  aria-label="Loading contribution graph"
                />
              ) : chartUnavailable ? (
                <div className="flex h-[104px] items-center rounded-lg border border-[var(--color-line)] bg-[var(--color-surface-2)]/40 px-3 text-sm text-[var(--color-muted)]">
                  {error || 'Contribution graph unavailable.'} View activity on GitHub.
                </div>
              ) : (
                <div className="rounded-lg border border-[var(--color-line)] bg-[var(--color-surface-2)]/40 p-3">
                  <svg
                    viewBox="0 0 663 104"
                    width={663}
                    height={104}
                    role="img"
                    aria-label={`Contribution graph for ${siteConfig.githubUsername}`}
                    className="block h-auto w-full"
                  >
                    {WEEKDAYS.map(([row, label, y]) => (
                      <text key={label} x={0} y={y} fontSize={9} style={{ fill: 'var(--color-muted)' }}>
                        {label}
                      </text>
                    ))}
                    {monthLabels.map(({ column, label }) => (
                      <text
                        key={`${label}-${column}`}
                        x={27 + column * 12}
                        y={10}
                        fontSize={10}
                        style={{ fill: 'var(--color-muted)' }}
                      >
                        {label}
                      </text>
                    ))}
                    {weeks.flatMap((week, column) =>
                      week.map((day, row) =>
                        day ? (
                          <rect
                            key={day.date}
                            x={27 + column * 12}
                            y={20 + row * 12}
                            width={10}
                            height={10}
                            rx={2}
                            style={{
                              fill: levelFill(day.level),
                              stroke: day.level === 0 ? 'var(--color-line)' : 'none',
                              strokeWidth: 0.5,
                            }}
                          />
                        ) : null,
                      ),
                    )}
                  </svg>
                </div>
              )}

              <div className="mt-2 flex items-center justify-end gap-2 pr-3 text-xs text-[var(--color-muted)]">
                <span>Less</span>
                <div className="flex items-center gap-1" aria-hidden="true">
                  {LEVEL_MIXES.map((_, level) => (
                    <span
                      key={level}
                      className="h-3 w-3 rounded-[2px] border border-[var(--color-line)]/60"
                      style={{ backgroundColor: levelFill(level) }}
                    />
                  ))}
                </div>
                <span>More</span>
              </div>
            </div>
          </div>
          <p className="gh-chart-hint m-only">Swipe sideways to see earlier months.</p>
        </div>
      </div>

      <div className="gh-lists-grid grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        <div className="gh-card card p-6 sm:p-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold tracking-[0.12em] uppercase text-[var(--color-heading)]">
                Featured repositories
              </p>
              <p className="gh-card-sub mt-2 text-sm leading-7 text-[var(--color-muted)]">
                A selection of public projects and code I have worked on.
              </p>
            </div>
            <BookMarked size={18} className="shrink-0 text-[var(--color-muted)]" aria-hidden="true" />
          </div>

          {loading ? (
            <div className="gh-skeleton-grid mt-6 grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="gh-repo-skeleton h-36 animate-pulse rounded-xl border border-[var(--color-line)] bg-[var(--color-surface-2)]/40" />
              ))}
            </div>
          ) : featuredRepos.length > 0 ? (
            <div id="gh-featured-list" className="gh-repos-grid mt-6 grid gap-4 sm:grid-cols-2">
              {featuredRepos.map((repo, index) => {
                const tech = repoTech(repo);
                return (
                  <a
                    key={repo.id}
                    href={repo.html_url}
                    target="_blank"
                    rel="noreferrer noopener"
                    data-mobile-hidden={index >= 3 && !showAllRepos ? 'true' : 'false'}
                    className="gh-repo-card group flex min-h-[160px] flex-col rounded-xl border border-[var(--color-line)] bg-[var(--color-surface-2)]/40 p-4 transition-all hover:-translate-y-0.5 hover:border-[var(--color-line-strong)] hover:bg-[var(--color-overlay-hover)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="gh-repo-name font-display text-base font-semibold tracking-tight text-[var(--color-text)]">
                        {repo.name}
                      </h3>
                      <ArrowUpRight size={15} className="mt-0.5 shrink-0 text-[var(--color-faint)] transition-colors group-hover:text-[var(--color-text)]" />
                    </div>
                    <p className="gh-repo-desc mt-2 line-clamp-2 text-sm leading-6 text-[var(--color-muted)]">
                      {repo.description || 'No description provided.'}
                    </p>
                    <div className="gh-repo-foot mt-auto pt-4">
                      {tech.length > 0 && (
                        <div className="gh-repo-tech mb-3 flex flex-wrap gap-1.5">
                          {tech.map((item) => (
                            <span
                              key={item}
                              className="gh-tech-chip rounded-full border border-[var(--color-line)] bg-[var(--color-surface)]/60 px-2.5 py-1 text-[11px] font-medium text-[var(--color-subtext)]"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="gh-repo-stats flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--color-muted)]">
                        <span className="inline-flex items-center gap-1">
                          <Star size={13} aria-hidden="true" />
                          {repo.stargazers_count}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <GitFork size={13} aria-hidden="true" />
                          {repo.forks_count}
                        </span>
                        <span>Updated {formatDate(repo.pushed_at)}</span>
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>
          ) : (
            <p className="mt-6 text-sm leading-7 text-[var(--color-muted)]">
              {repoError || 'No public repositories to show right now.'}{' '}
              <a href={siteConfig.githubProfileUrl} target="_blank" rel="noreferrer noopener" className="underline underline-offset-4">
                View on GitHub
              </a>
              .
            </p>
          )}

          {!loading && featuredRepos.length > 3 && (
            <button
              type="button"
              className="gh-show-btn"
              aria-expanded={showAllRepos}
              aria-controls="gh-featured-list"
              onClick={() => setShowAllRepos((v) => !v)}
            >
              <span>{showAllRepos ? 'Show fewer repositories' : `Show all ${featuredRepos.length} repositories`}</span>
              <ChevronDown size={15} className={`gh-btn-chevron${showAllRepos ? ' rotate-180' : ''}`} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="gh-card card p-6 sm:p-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold tracking-[0.12em] uppercase text-[var(--color-heading)]">
                Recent activity
              </p>
              <p className="gh-card-sub mt-2 text-sm leading-7 text-[var(--color-muted)]">
                Latest public GitHub activity.
              </p>
            </div>
            <Clock3 size={18} className="shrink-0 text-[var(--color-muted)]" aria-hidden="true" />
          </div>

          {loading ? (
            <div className="gh-skeleton-activity mt-6 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-12 animate-pulse rounded-lg bg-[var(--color-surface-2)]/60" />
              ))}
            </div>
          ) : recentActivity.length > 0 ? (
            <>
              <ul id="gh-recent-list" className="gh-activity-list mt-6 divide-y divide-[var(--color-line)]">
                {recentActivity.map((item, index) => (
                  <li
                    key={item.id}
                    data-mobile-hidden={index >= 3 && !showAllActivity ? 'true' : 'false'}
                    className="gh-activity-item py-3 first:pt-0 last:pb-0"
                  >
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="gh-activity-link group block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                    >
                      <p className="text-sm leading-6 text-[var(--color-text)]">
                        <span className="text-[var(--color-muted)]">{item.action}</span>{' '}
                        <span className="font-medium text-[var(--color-text)] group-hover:underline underline-offset-4">
                          {item.target}
                        </span>
                      </p>
                      <p className="mt-1 text-xs text-[var(--color-faint)]">
                        <span>{item.when}</span>
                        {item.date && <span className="mx-1.5">·</span>}
                        {item.date && <span>{item.date}</span>}
                      </p>
                    </a>
                  </li>
                ))}
              </ul>
              {recentActivity.length > 3 && (
                <button
                  type="button"
                  className="gh-show-btn"
                  aria-expanded={showAllActivity}
                  aria-controls="gh-recent-list"
                  onClick={() => setShowAllActivity((v) => !v)}
                >
                  <span>{showAllActivity ? 'Show less activity' : 'Show all recent activity'}</span>
                  <ChevronDown size={15} className={`gh-btn-chevron${showAllActivity ? ' rotate-180' : ''}`} aria-hidden="true" />
                </button>
              )}
            </>
          ) : (
            <p className="mt-6 text-sm leading-7 text-[var(--color-muted)]">
              No recent public activity to show.{' '}
              <a href={siteConfig.githubProfileUrl} target="_blank" rel="noreferrer noopener" className="underline underline-offset-4">
                View on GitHub
              </a>
              .
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
