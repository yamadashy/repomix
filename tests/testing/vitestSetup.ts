import * as fc from 'fast-check';

// Disable the token-count disk cache by default for the entire test suite so
// that (a) test runs do not read or write the developer's real cache file in
// $TMPDIR and (b) tests asserting on worker dispatch behavior are not skewed
// by entries left behind by a previous run. Tests that exercise the cache
// directly explicitly clear this variable in their own setup.
if (process.env.REPOMIX_TOKEN_CACHE === undefined) {
  process.env.REPOMIX_TOKEN_CACHE = '0';
}

// Global fast-check settings for the property tests (*.prop.test.ts). CI runs the
// defaults; set FC_NUM_RUNS for a deeper local run and FC_SEED to replay a failure.
// `npm run test-prop-deep` passes `--mode prop-deep` instead of an env-var prefix so
// the script also works under cmd.exe on Windows.
// Vitest exposes the mode as import.meta.env.MODE; the cast avoids pulling in vite/client types.
const vitestMode = (import.meta as ImportMeta & { env?: { MODE?: string } }).env?.MODE;
const fcDefaultNumRuns = vitestMode === 'prop-deep' ? 10000 : 100;
const fcNumRuns = Number(process.env.FC_NUM_RUNS ?? fcDefaultNumRuns);
const fcSeed = process.env.FC_SEED === undefined ? undefined : Number(process.env.FC_SEED);
fc.configureGlobal({
  numRuns: Number.isInteger(fcNumRuns) && fcNumRuns > 0 ? fcNumRuns : fcDefaultNumRuns,
  ...(fcSeed !== undefined && Number.isFinite(fcSeed) ? { seed: fcSeed } : {}),
});
