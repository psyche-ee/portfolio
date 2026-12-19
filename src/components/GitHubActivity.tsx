import { useEffect, useState } from 'react';
import { ArrowUpRight, Code2 } from 'lucide-react';
import { siteConfig } from '../config/site';

type ContributionsResponse = {
  total: {
    lastYear?: number;
  };
};

export default function GitHubActivity() {
  const [totalContributions, setTotalContributions] = useState<number | null>(null);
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
    </div>
  );
}
