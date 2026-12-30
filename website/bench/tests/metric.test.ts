import { describe, expect, test } from 'vitest';
import { buildChartModel } from '../src/lib/chartModel';
import { toCsv } from '../src/lib/csv';
import { parseExtra, toDataset } from '../src/lib/parse';
import { resolvePeriod } from '../src/lib/period';
import { buildSeries, caseLabel } from '../src/lib/series';
import { DEFAULT_VIEW, decodeView, encodeView, reconcileView } from '../src/lib/viewState';
import { HOUR } from './helpers';

const node = 'Repomix Pack (Linux)';
const bun = 'Repomix Pack [Bun] (Linux)';
const time = 'Q1: 550ms, Q3: 790ms\nAll times: 550, 630, 790ms\nRunner: Test CPU x4';
const peak = 'Peak RSS: 240.5 MiB (Q1 220, Q3 240.5)\nAll peaks: 240.5, 220 MiB';
const entry = (i: number, memory = '') => ({
  date: i * HOUR,
  commit: { id: String(i), message: `commit ${i}` },
  benches: [
    { name: node, value: 630, extra: `${time}\nRuntime: node v26.15.1\n${memory}` },
    { name: bun, value: 504, extra: `${time}\nBun/Node: 0.80` },
  ],
});

describe('metric selection', () => {
  test.each(['time', 'memory'] as const)(
    'cold %s starts at its first measurement alongside older defaults',
    (metric) => {
      const latest = entry(2, peak);
      latest.benches.push({ name: 'Repomix Pack cold (Linux)', value: 1200, extra: 'Peak RSS: 450 MiB' });
      const dataset = toDataset({ entries: { main: [entry(1, peak), latest] } }, [], metric);
      const [warm, cold] = buildSeries(dataset, DEFAULT_VIEW.window, null);
      expect(warm.info.id).toBe(node);
      expect(warm.points).toHaveLength(2);
      expect(cold.info).toMatchObject({ mode: 'cold', runtime: 'node', os: 'Linux' });
      expect(caseLabel(cold.info)).toBe('Default (cold)');
      const range = resolvePeriod(DEFAULT_VIEW.period, dataset);
      const model = buildChartModel(dataset, [{ data: cold, baseline: null }], range, DEFAULT_VIEW);
      expect(model.rows.map((r) => r.index)).toEqual([1]);
      expect(model.series[0].points[0].y).toBe(metric === 'time' ? 1200 : 450);
    },
  );

  test('switching metrics drops stale CPU and commit filters without substituting another comparison', () => {
    const raw = { entries: { main: [entry(0), entry(1, peak), entry(2, peak)] } };
    const memory = toDataset(raw, [], 'memory');
    const view = decodeView('#tab=compare&rt=bun&cpu=Old&c=0&a=0&b=1');
    expect(encodeView(reconcileView({ ...view, metric: 'memory' }, memory))).toBe('metric=memory&tab=compare');
  });

  test('after loading a shared link, validate both sides and leave valid selections unchanged', () => {
    const raw = { entries: { main: [entry(0), entry(1, peak), entry(2, peak)] } };
    const memory = toDataset(raw, [], 'memory');
    for (const pair of ['a=0&b=1', 'a=1&b=0', 'a=1']) {
      const pending = decodeView(`#metric=memory&tab=compare&${pair}`);
      const resolved = reconcileView(pending, memory);
      expect(encodeView(resolved)).toBe('metric=memory&tab=compare');
      expect(reconcileView(resolved, memory)).toBe(resolved);
    }
    const valid = decodeView('#metric=memory&tab=compare&cpu=Test+CPU&c=1&a=1&b=2');
    expect(reconcileView(valid, memory)).toBe(valid);
    const periods = decodeView('#metric=memory&tab=compare&a=2026-12-02~2026-12-03&b=2026-12-04~2026-12-05');
    expect(reconcileView(periods, memory)).toBe(periods);
  });

  test('old links and new entries still show the same times', () => {
    expect(decodeView('#tab=commits').metric).toBe('time');
    expect(parseExtra(peak)).toMatchObject({ q1: null, q3: null, runs: [] });
    expect(parseExtra(`${time}\n${peak}`)).toEqual(parseExtra(time));
    const dataset = toDataset({ entries: { main: [entry(0), entry(1, peak)] } });
    expect(dataset.entries.map((e) => e.measurements.get(node)?.value)).toEqual([630, 630]);
    expect(dataset.entries[1].measurements.get(bun)?.bunNodeRatio).toBe(0.8);
  });

  test('memory has its own quartiles and runs, even when only some runs report a peak', () => {
    const raw = { entries: { main: [entry(0), entry(1, peak), entry(2, 'Peak RSS: 207 MiB')] } };
    const dataset = toDataset(raw, [], 'memory');
    expect(dataset.entries.map((e) => [e.index, e.sha])).toEqual([
      [0, '1'],
      [1, '2'],
    ]);
    expect(dataset.series.map((s) => s.id)).toEqual([node]);
    expect(dataset.entries[0].measurements.get(node)).toEqual({
      value: 240.5,
      q1: 220,
      q3: 240.5,
      runs: [220, 240.5],
      cpu: 'Test CPU',
      cores: 4,
      runtimeVersion: 'node 26.15.1',
      bunNodeRatio: null,
    });
    expect(dataset.entries[1].measurements.get(node)).toMatchObject({ value: 207, q1: null, q3: null, runs: [] });
  });

  test('a missing or invalid peak is never replaced by a time or zero', () => {
    const raw = {
      entries: { main: [entry(0, 'All peaks: 200 MiB'), entry(1, 'Peak RSS: 0 MiB'), entry(2, 'Peak RSS: NaN MiB')] },
    };
    expect(toDataset(raw, [], 'memory').entries).toEqual([]);
    expect(toDataset(raw).entries).toHaveLength(3);
  });

  test('the Bun time ratio does not carry over to memory', () => {
    expect(parseExtra(`Bun/Node: 0.80\n${peak}`, 'memory').bunNodeRatio).toBeNull();
  });

  test.each([0, 1, 2, 15])('a shared memory link charts and exports only the %i measured commits', (count) => {
    const raw = { entries: { main: [entry(0), ...Array.from({ length: count }, (_, i) => entry(i + 1, peak))] } };
    const view = decodeView(encodeView({ ...DEFAULT_VIEW, metric: 'memory' }));
    const dataset = toDataset(raw, [], view.metric);
    const series = buildSeries(dataset, view.window, view.cpu);
    const range = resolvePeriod(view.period, dataset);
    expect(dataset.entries).toHaveLength(count);
    const csv = toCsv(dataset, series, range).split('\n');
    expect(csv[0]).toContain('median_mib,q1_mib,q3_mib');
    expect(csv).toHaveLength(count + 1);
    if (count === 0) return;
    expect(csv[1]).toContain('240.5,220,240.5,2');
    for (const byCommit of [true, false]) {
      const model = buildChartModel(dataset, [{ data: series[0], baseline: null }], range, { ...view, byCommit });
      expect(model.rows).toHaveLength(count);
      expect(model.rows[0].x).toBe(byCommit ? 0 : HOUR);
      expect(model.xDomain[1]).toBeGreaterThan(model.xDomain[0]);
      expect(model.series[0].points[0].y).toBe(240.5);
    }
  });
});
