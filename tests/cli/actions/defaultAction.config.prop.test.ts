import * as fc from 'fast-check';
import { expect, test } from 'vitest';
import { buildCliConfig } from '../../../src/cli/actions/defaultAction.js';
import { mergeConfigs } from '../../../src/config/configLoad.js';

const styleArb = fc.constantFrom('xml', 'json', 'markdown', 'plain');
const extension = { xml: 'xml', json: 'json', markdown: 'md', plain: 'txt' };
const fileArb = fc.record({
  output: fc.record({
    style: styleArb,
    filePath: fc.constantFrom(undefined, 'from-file.txt'),
    headerText: fc.constant('From file'),
    topFilesLength: fc.integer({ min: 1, max: 20 }),
    git: fc.record({
      sortByChanges: fc.boolean(),
      includeDiffs: fc.boolean(),
      includeLogs: fc.boolean(),
      includeLogsCount: fc.integer({ min: 1, max: 20 }),
    }),
  }),
  include: fc.subarray(['src/**', 'README.md']),
  ignore: fc.record({ customPatterns: fc.subarray(['*.ts', '!index.ts', 'cache/']) }),
});

const optionsArb = fc.record({
  style: fc.option(styleArb, { nil: undefined }),
  output: fc.constantFrom(undefined, 'from-cli.txt'),
  topFilesLen: fc.constantFrom(undefined, 0, 42),
  headerText: fc.constantFrom(undefined, '', '日本語'),
  // Commander supplies true for an absent --no-git-sort-by-changes.
  gitSortByChanges: fc.boolean(),
  includeDiffs: fc.constantFrom(undefined, true),
  includeLogs: fc.constantFrom(undefined, true),
  includeLogsCount: fc.constantFrom(undefined, 30),
});

test('CLI overrides preserve unrelated file settings and append patterns in order (property)', async () => {
  await fc.assert(
    fc.property(
      fileArb,
      optionsArb,
      fc.subarray(['!main.ts', '**/*.{test,spec}.ts', 'main.ts']),
      (file, options, rules) => {
        const cli = buildCliConfig({ ...options, include: 'docs/**, , **/*.{js,ts}', ignore: rules.join(', ') });
        const merged = mergeConfigs(process.cwd(), file, cli);

        const style = options.style ?? file.output.style;
        const git = file.output.git;
        expect(merged.output).toMatchObject({
          style,
          filePath: options.output ?? file.output.filePath ?? `repomix-output.${extension[style]}`,
          headerText: options.headerText ?? file.output.headerText,
          topFilesLength: options.topFilesLen ?? file.output.topFilesLength,
          git: {
            sortByChanges: options.gitSortByChanges && git.sortByChanges,
            includeDiffs: options.includeDiffs ?? git.includeDiffs,
            includeLogs: options.includeLogs ?? git.includeLogs,
            includeLogsCount: options.includeLogsCount ?? git.includeLogsCount,
          },
        });
        expect(merged.include).toEqual([...file.include, 'docs/**', '**/*.{js,ts}']);
        expect(merged.ignore.customPatterns).toEqual([...file.ignore.customPatterns, ...rules]);
      },
    ),
  );
});
