import { logger } from './logger.js';
import type { RepomixProgressCallback } from './types.js';

const traceProgressError = (error: unknown) => {
  logger.trace('progressCallback error:', error);
};

export type WrappedProgressCallback = (message: string) => void;

/** Core callers can stop work by throwing synchronously. Never wait for a progress update. */
export const wrapProgressCallback =
  (callback: RepomixProgressCallback): WrappedProgressCallback =>
  (message): void => {
    const result = callback(message);
    if (result !== undefined) {
      Promise.resolve(result).catch(traceProgressError);
    }
  };

/** Actions also isolate synchronous listener errors. */
export const createSafeProgressCallback = (callback?: RepomixProgressCallback) => {
  if (!callback) return () => {};
  const report = wrapProgressCallback(callback);
  return (message: string): void => {
    try {
      report(message);
    } catch (error) {
      traceProgressError(error);
    }
  };
};
