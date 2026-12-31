import { expect, test, vi } from 'vitest';
import { execGitDiff, execGitLog } from '../../../src/core/git/gitCommand.js';
import { getGitDiffs, getStagedDiff, getWorkTreeDiff } from '../../../src/core/git/gitDiffHandle.js';
import { getGitLog, getGitLogs } from '../../../src/core/git/gitLogHandle.js';
import { silenceLogger } from '../../testing/loggerDoubles.js';
import { createMockConfig } from '../../testing/testUtils.js';

const maxBufferError = Object.assign(new Error('stdout maxBuffer length exceeded'), {
  code: 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER',
});

test.each(['working tree', 'staged changes'])(
  '--include-diffs warns once and omits only the oversized diff of the %s',
  async (part) => {
    const { warn } = silenceLogger();
    const staged = part === 'staged changes';
    const execFileAsync = vi.fn().mockImplementation(async (_file: string, args: string[]) => {
      if (args.includes('ls-files')) return { stdout: '' };
      if (args.includes('--cached') === staged) throw maxBufferError;
      return { stdout: 'kept diff' };
    });
    const deps = {
      isGitRepository: async () => true,
      execGitDiff: (dir: string, options?: string[]) => execGitDiff(dir, options, { execFileAsync }),
    };
    const config = createMockConfig({ output: { git: { includeDiffs: true } } });
    const result = await getGitDiffs(['/repo'], config, {
      getWorkTreeDiff: (dir) => getWorkTreeDiff(dir, deps),
      getStagedDiff: (dir) => getStagedDiff(dir, deps),
    });

    expect(result).toEqual({
      workTreeDiffContent: staged ? 'kept diff' : '',
      stagedDiffContent: staged ? '' : 'kept diff',
    });
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      `The Git diff of the ${part} is larger than 64 MiB and was left out of the output.`,
    );
  },
);

test('--include-logs still fails when the Git log exceeds the buffer', async () => {
  const { warn } = silenceLogger();
  const execFileAsync = vi.fn().mockRejectedValue(maxBufferError);
  const config = createMockConfig({ output: { git: { includeLogs: true } } });
  const result = getGitLogs(['/repo'], config, {
    getGitLog: (dir, count) =>
      getGitLog(dir, count, {
        isGitRepository: async () => true,
        execGitLog: (cwd, limit, separator) => execGitLog(cwd, limit, separator, { execFileAsync }),
      }),
  });

  await expect(result).rejects.toThrow('Failed to get git logs: stdout maxBuffer length exceeded');
  expect(warn).not.toHaveBeenCalled();
});
