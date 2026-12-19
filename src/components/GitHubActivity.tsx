import { useEffect, useState } from 'react';
import { ArrowUpRight, Code2, GitCommitHorizontal } from 'lucide-react';
import { siteConfig } from '../config/site';

type CommitSearchResponse = {
  total_count: number;
  incomplete_results: boolean;
};

export default function GitHubActivity() {
  const [totalCommits, setTotalCommits] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [chartColor, setChartColor] = useState('7fb0ff');

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(
          `https://api.github.com/search/commits?q=author:${siteConfig.githubUsername}`,
          {
            signal: controller.signal,
            headers: { Accept: 'application/vnd.github+json' },
          },
        );

        if (!response.ok) {
          throw new Error('Unable to load total commits right now.');
        }

        const data = (await response.json()) as CommitSearchResponse;
        setTotalCommits(data.total_count);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Unable to load total commits.');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const syncChartColor = () => {
      setChartColor(document.documentElement.dataset.theme === 'light' ? '1d4ed8' : '7fb0ff');
    };

    syncChartColor();
    const observer = new MutationObserver(syncChartColor);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="card p-6 sm:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold tracking-[0.12em] uppercase text-[var(--color-heading)]">
            Contribution graph
          </p>
          <p className="mt-2 text-sm leading-7 text-[var(--color-muted)]">
            Public GitHub contributions from the past year.
          </p>
        </div>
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

      <div
        className="mt-6 overflow-x-auto rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
        tabIndex={0}
        role="region"
        aria-label="Scrollable GitHub contribution graph"
      >
        <div className="min-w-[640px]">
          <img
            src={`https://ghchart.rshah.org/${chartColor}/${siteConfig.githubUsername}`}
            alt={`GitHub contribution graph for ${siteConfig.githubUsername}`}
            loading="lazy"
            decoding="async"
            width={663}
            height={104}
            className="github-chart block h-auto w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-surface-2)]/40 p-3"
          />
        </div>
      </div>
      <p className="mt-3 text-xs text-[var(--color-faint)]">
        Contributions shown for @{siteConfig.githubUsername}.
      </p>

      <div className="mt-6 flex flex-col gap-4 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface-2)]/45 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
            <GitCommitHorizontal size={18} />
          </span>
          <div>
            <p className="text-sm font-semibold tracking-[0.12em] uppercase text-[var(--color-heading)]">
              Total commits
            </p>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Public commits authored on GitHub.
            </p>
          </div>
        </div>

        {loading ? (
          <div
            className="h-9 w-24 animate-pulse rounded-lg bg-[var(--color-surface-2)]"
            aria-label="Loading total commits"
          />
        ) : error ? (
          <p className="text-sm text-[var(--color-muted)]">Unavailable</p>
        ) : (
          <p className="font-display text-3xl font-bold text-[var(--color-text)]">
            {totalCommits?.toLocaleString('en-US') ?? '—'}
          </p>
        )}
      </div>

      {!loading && error && (
        <p className="mt-3 text-xs text-[var(--color-faint)]">
          {error} You can view the full activity on GitHub.
        </p>
      )}
    </div>
  );
}
