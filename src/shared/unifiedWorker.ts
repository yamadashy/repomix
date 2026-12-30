// For bundled deployments, point REPOMIX_WORKER_PATH at a module that exports
// this handler as its default and onWorkerTermination for cleanup. Tinypool
// starts the worker with the pool's workerType in workerData.

import { workerData } from 'node:worker_threads';

/**
 * Identifies the handler for a worker task. Tinypool loads a separate file for
 * each type by default. When `REPOMIX_WORKER_PATH` is set, it loads one bundle
 * for all types. The bundled worker infers the type from the task when possible,
 * then falls back to `workerType` in `workerData` and finally `REPOMIX_WORKER_TYPE`.
 */
export type WorkerType = 'fileProcess' | 'securityCheck' | 'calculateMetrics';

// Worker handler type - uses 'any' to accommodate different worker signatures
// biome-ignore lint/suspicious/noExplicitAny: Worker handlers have varying signatures
type WorkerHandler = (task: any) => Promise<any>;
type WorkerCleanup = () => void | Promise<void>;

type WorkerModule = { default: WorkerHandler; onWorkerTermination?: WorkerCleanup };

// Dynamic imports avoid loading all worker code when not needed.
const workerModuleLoaders: Record<WorkerType, () => Promise<WorkerModule>> = {
  fileProcess: () => import('../core/file/workers/fileProcessWorker.js'),
  securityCheck: () => import('../core/security/workers/securityCheckWorker.js'),
  calculateMetrics: () => import('../core/metrics/workers/calculateMetricsWorker.js'),
};

// Cache loaded handlers by worker type
const handlerCache = new Map<WorkerType, { handler: WorkerHandler; cleanup?: WorkerCleanup }>();

/**
 * Load the appropriate worker handler based on workerType.
 * Results are cached for reuse.
 */
const loadWorkerHandler = async (
  workerType: WorkerType,
  loaders: Record<WorkerType, () => Promise<WorkerModule>>,
): Promise<{ handler: WorkerHandler; cleanup?: WorkerCleanup }> => {
  // Check cache first
  const cached = handlerCache.get(workerType);
  if (cached) {
    return cached;
  }

  // Own-property check so an unexpected workerType string cannot reach Object.prototype members.
  if (!Object.hasOwn(loaders, workerType)) {
    throw new Error(`Unknown worker type: ${workerType}`);
  }
  const module = await loaders[workerType]();
  const result = { handler: module.default, cleanup: module.onWorkerTermination };

  // Cache the result
  handlerCache.set(workerType, result);
  return result;
};

/**
 * Infer worker type from task structure.
 * This is used in bundled environments where Tinypool may reuse child processes
 * across different worker pools.
 */
const inferWorkerTypeFromTask = (task: unknown): WorkerType | null => {
  if (!task || typeof task !== 'object') {
    return null;
  }

  const taskObj = task as Record<string, unknown>;

  // fileProcess: has files array and config
  if (Array.isArray(taskObj.files) && 'config' in taskObj) {
    return 'fileProcess';
  }

  // calculateMetrics: single mode has content+encoding, batch mode has items+encoding
  if ('encoding' in taskObj && ('content' in taskObj || 'items' in taskObj)) {
    return 'calculateMetrics';
  }

  // securityCheck: has items array without encoding (distinguishes from batch calculateMetrics)
  if ('items' in taskObj && !('encoding' in taskObj)) {
    return 'securityCheck';
  }

  return null;
};

/**
 * Get workerType from workerData.
 * In Tinypool child_process mode, workerData is an array.
 */
const getWorkerTypeFromWorkerData = (workerData: unknown): WorkerType | undefined => {
  if (!workerData) {
    return undefined;
  }

  // Handle array format (Tinypool child_process mode)
  if (Array.isArray(workerData)) {
    for (const item of workerData) {
      if (item && typeof item === 'object' && 'workerType' in item) {
        return item.workerType as WorkerType;
      }
    }
    return undefined;
  }

  // Handle object format (worker_threads mode)
  if (typeof workerData === 'object' && 'workerType' in workerData) {
    return (workerData as { workerType?: WorkerType }).workerType;
  }

  return undefined;
};

/**
 * Default export for Tinypool.
 * This function is called for each task and delegates to the appropriate handler.
 *
 * In bundled environments where Tinypool may reuse child processes across different
 * worker pools, we use task-based inference to determine the correct handler.
 */
export default async (
  task: unknown,
  deps = { workerData, workerModuleLoaders, env: process.env },
): Promise<unknown> => {
  // Determine worker type: try workerData/env first, then infer from task
  let workerType: WorkerType | undefined =
    getWorkerTypeFromWorkerData(deps.workerData) ?? (deps.env.REPOMIX_WORKER_TYPE as WorkerType | undefined);

  // In bundled environments, Tinypool may reuse child processes.
  // If the task doesn't match the initially configured worker type, infer from task.
  const inferredType = inferWorkerTypeFromTask(task);

  // Use inferred type if available (more reliable in bundled env)
  if (inferredType) {
    workerType = inferredType;
  }

  if (!workerType) {
    throw new Error('Cannot determine worker type from workerData, env, or task structure');
  }

  // Load handler (cached)
  const { handler } = await loadWorkerHandler(workerType, deps.workerModuleLoaders);
  return handler(task);
};

/**
 * Cleanup function for Tinypool teardown.
 * Cleans up all cached handlers.
 */
export const onWorkerTermination = async (): Promise<void> => {
  for (const { cleanup } of handlerCache.values()) {
    if (cleanup) {
      await cleanup();
    }
  }
  handlerCache.clear();
};
