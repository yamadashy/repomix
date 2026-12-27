import { usePlotArea } from 'recharts';
import type { ChartModel } from '@/lib/chartModel';

/**
 * Pixel positions from the plot area and the model's own domains. Recharts'
 * scale hooks return NaN on the first render, before the axes are registered.
 */
export const usePlotScales = (model: ChartModel) => {
  const plot = usePlotArea();
  if (!plot || !(plot.width > 0) || !(plot.height > 0)) return null;
  const [left, right] = model.xDomain;
  const [bottom, top] = model.yDomain;
  return {
    plot,
    x: (value: number) => plot.x + ((value - left) / (right - left || 1)) * plot.width,
    y: (value: number) => plot.y + (1 - (value - bottom) / (top - bottom || 1)) * plot.height,
    xValue: (pixel: number) => left + ((pixel - plot.x) / plot.width) * (right - left),
  };
};
