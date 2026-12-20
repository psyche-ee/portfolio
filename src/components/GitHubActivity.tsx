import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Code2 } from 'lucide-react';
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

// One blue signal, stepped from faint to full. Level 0 is deliberately blank:
// a recessed neutral, never a bright near-white square in dark mode.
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

export default function GitHubActivity() {
  const [totalContributions, setTotalContributions] = useState<number | null>(null);
  const [days, setDays] = useState<ContributionDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(
          `https://github-contributions-api.jogruber.de/v4/${siteConfig.githubUsername}?y=last`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error('Unable to load contributions right now.');
        }

        const data = (await response.json()) as ContributionsResponse;
        const lastYear = data.total?.lastYear;
        if (typeof lastYear !== 'number') {
          throw new Error('Unable to load contributions right now.');
        }

        setTotalContributions(lastYear);
        setDays(Array.isArray(data.contributions) ? data.contributions : []);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Unable to load contributions.');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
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

  const chartUnavailable = !loading && (Boolean(error) || days.length === 0);

  return (
    <div className="card p-6 sm:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <p className="text-sm font-semibold tracking-[0.12em] uppercase text-[var(--color-heading)]">
          Contribution graph
        </p>
        <a
          href={siteConfig.githubProfileUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex min-h-11 items-center gap-2 self-start text-sm font-medium text-[var(--color-accent)] transition-colors hover:text-[var(--color-accent-hover)]"
        >
          <Code2 size={16} />
          View GitHub profile
          <ArrowUpRight size={15} />
        </a>
      </div>

      <p
        className="flex flex-wrap items-baseline gap-x-2 text-sm text-[var(--color-muted)]"
        aria-live="polite"
      >
        {error && !loading ? (
          <span>Contributions unavailable. View activity on GitHub.</span>
        ) : (
          <>
            {loading ? (
              <span
                className="inline-block h-7 w-16 animate-pulse rounded bg-[var(--color-surface-2)]"
                aria-label="Loading contributions"
              />
            ) : (
              <span className="font-display text-2xl font-bold tabular-nums text-[var(--color-text)]">
                {totalContributions?.toLocaleString('en-US') ?? '—'}
              </span>
            )}
            <span>public contributions in the past year</span>
          </>
        )}
      </p>

      <div
        className="mt-4 overflow-x-auto rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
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
              Contribution graph unavailable. View activity on GitHub.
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
                  <text
                    key={label}
                    x={0}
                    y={y}
                    fontSize={9}
                    style={{ fill: 'var(--color-muted)' }}
                  >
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
    </div>
  );
}
