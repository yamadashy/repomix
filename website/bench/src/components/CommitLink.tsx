import { shortSha } from '@/lib/format';
import type { CommitEntry, Dataset } from '@/lib/types';

const linkClass = 'underline decoration-input underline-offset-4 hover:decoration-current';

export const CommitLinks = ({ dataset, entry }: { dataset: Dataset; entry: CommitEntry }) => (
  <span className="inline-flex gap-3">
    {entry.url ? (
      <a href={entry.url} target="_blank" rel="noreferrer" className={linkClass}>
        {shortSha(entry.sha)}
      </a>
    ) : (
      shortSha(entry.sha)
    )}
    {entry.pr && (
      <a href={`${dataset.repoUrl}/pull/${entry.pr}`} target="_blank" rel="noreferrer" className={linkClass}>
        #{entry.pr}
      </a>
    )}
  </span>
);
