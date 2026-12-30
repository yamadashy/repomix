import type { RepomixConfigMerged } from '../../../config/configSchema.js';
import { logger, setLogLevelByWorkerData } from '../../../shared/logger.js';
import { cleanupLanguageParser, parseFile } from '../../treeSitter/parseFile.js';
import type { FileInclusionLevel } from '../fileLevelResolve.js';
import { processContent } from '../fileProcessContent.js';
import type { ProcessedFile, RawFile } from '../fileTypes.js';

// Initialize logger configuration from workerData at module load time
// This must be called before any logging operations in the worker
setLogLevelByWorkerData();

export interface FileProcessTask {
  config: RepomixConfigMerged;
  // Precomputed in the main thread (processFiles) so the worker does not repeat
  // the glob matching to resolve the inclusion level.
  files: { rawFile: RawFile; level: FileInclusionLevel }[];
}

export default async ({ files, config }: FileProcessTask): Promise<ProcessedFile[]> => {
  const results: ProcessedFile[] = [];
  for (const { rawFile, level } of files) {
    const start = process.hrtime.bigint();
    logger.trace(`Processing file: ${rawFile.path}`);
    const content = await processContent(rawFile, config, level, { parseFile });
    const duration = Number(process.hrtime.bigint() - start) / 1e6;
    logger.trace(`Processed file: ${rawFile.path}. Took: ${duration.toFixed(2)}ms`);
    results.push({ path: rawFile.path, content });
  }
  return results;
};

// Export cleanup function for Tinypool teardown
export const onWorkerTermination = async (): Promise<void> => {
  await cleanupLanguageParser();
};
