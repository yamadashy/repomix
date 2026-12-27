export const formatMs = (value: number) => `${Math.round(value).toLocaleString('en-US')} ms`;

/** Signed change of time taken: negative is faster. */
export const formatChange = (ratio: number, digits = 0): string => {
  const percent = (ratio - 1) * 100;
  const rounded = Number(Math.abs(percent).toFixed(digits));
  if (rounded === 0) return '0%';
  return `${percent < 0 ? '−' : '+'}${rounded.toFixed(digits)}%`;
};

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const shortFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
const monthFormat = new Intl.DateTimeFormat('en-GB', { month: 'short' });
const timeFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export const formatDate = (ms: number) => dateFormat.format(ms);
export const formatShortDate = (ms: number) => shortFormat.format(ms);
export const formatMonth = (ms: number) => monthFormat.format(ms);
export const formatDateTime = (ms: number) => timeFormat.format(ms);
export const shortSha = (sha: string) => sha.slice(0, 7);

/** Local calendar day for date inputs. */
export const toDateInput = (ms: number): string => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const plural = (count: number, word: string) =>
  `${count.toLocaleString('en-US')} ${word}${count === 1 ? '' : 's'}`;
/** "node 26.15.1" as people write it. */
export const formatRuntime = (version: string) => version.replace(/^node /, 'Node.js ').replace(/^bun /, 'Bun ');
export const joinWords = (words: string[]) =>
  words.length < 2 ? (words[0] ?? '') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;
