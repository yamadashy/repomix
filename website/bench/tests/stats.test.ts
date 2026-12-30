import { describe, expect, test } from 'vitest';
import { findOutliers, median, niceTicks, rankSumPValue, rollingMedian } from '../src/lib/stats';

test('median of odd, even and empty lists', () => {
  expect(median([3, 1, 2])).toBe(2);
  expect(median([4, 1, 2, 3])).toBe(2.5);
  expect(median([])).toBeNaN();
});

describe('rollingMedian', () => {
  test('ignores a single spike', () => {
    expect(rollingMedian([10, 10, 99, 10, 10], 3)).toEqual([10, 10, 10, 10, 10]);
  });

  test('keeps a step where it happened', () => {
    expect(rollingMedian([10, 10, 10, 10, 5, 5, 5, 5], 3)).toEqual([10, 10, 10, 10, 5, 5, 5, 5]);
  });

  test('works with fewer points than the window and with gaps', () => {
    expect(rollingMedian([1, 2, 3], 15)).toEqual([2, 2, 2]);
    expect(rollingMedian([1, null, 3], 3)).toEqual([1, 2, 3]);
    expect(rollingMedian([null, null], 3)).toEqual([null, null]);
    expect(rollingMedian([], 3)).toEqual([]);
  });
});

describe('findOutliers', () => {
  test('marks a short burst but not a lasting new level', () => {
    const values = [...Array(12).fill(1000), 5000, 4000, 4400, ...Array(12).fill(1000)];
    expect(findOutliers(values).flatMap((o, i) => (o ? [i] : []))).toEqual([12, 13, 14]);
    expect(findOutliers([...Array(20).fill(3000), ...Array(20).fill(1000)]).slice(0, 12)).not.toContain(true);
    expect(findOutliers([...Array(20).fill(3000), ...Array(20).fill(1000)])).not.toContain(true);
  });
});

test('rankSumPValue separates different samples from equal ones', () => {
  const low = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  expect(rankSumPValue(low, low)).toBeGreaterThan(0.9);
  expect(
    rankSumPValue(
      low,
      low.map((v) => v + 20),
    ),
  ).toBeLessThan(0.001);
  expect(rankSumPValue([], low)).toBe(1);
  expect(rankSumPValue([5, 5, 5], [5, 5, 5])).toBe(1);
  // Checked against the tie-corrected normal approximation with continuity correction.
  expect(rankSumPValue(Array(10).fill(100), [...Array(4).fill(100), ...Array(6).fill(120)])).toBeCloseTo(0.00502, 4);
});

test('niceTicks covers the range with round steps', () => {
  expect(niceTicks(386, 1442)).toEqual([250, 500, 750, 1000, 1250, 1500]);
  expect(niceTicks(0, 1)[0]).toBe(0);
  expect(niceTicks(5, 5).length).toBeGreaterThan(1);
});
