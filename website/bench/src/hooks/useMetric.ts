import { createContext, useContext } from 'react';
import { formatMs } from '@/lib/format';
import type { Metric } from '@/lib/types';

export const MetricContext = createContext<Metric>('time');

const metrics = {
  time: {
    memory: false,
    unit: 'ms',
    title: 'Time per run',
    format: formatMs,
    decrease: 'Faster',
    increase: 'Slower',
  },
  memory: {
    memory: true,
    unit: 'MiB',
    title: 'Peak memory per run',
    format: (value: number) => `${value.toLocaleString('en-US', { maximumFractionDigits: 1 })} MiB`,
    decrease: 'Less memory',
    increase: 'More memory',
  },
};

export const useMetric = () => metrics[useContext(MetricContext)];
