// Workers and child processes can inherit the preload. Only the CLI should report its peak.
const file = process.env.REPOMIX_BENCH_RSS;
delete process.env.REPOMIX_BENCH_RSS;

if (file) {
  process.on('exit', () => {
    try {
      require('node:fs').writeFileSync(file, String(process.resourceUsage().maxRSS));
    } catch {
      // A missing memory sample must not turn a successful run into a failure.
    }
  });
}
