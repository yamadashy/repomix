import { setLogLevel } from 'repomix';

// Even errors can include uploaded paths. Configure the shared logger once,
// before either packer creates workers. packAction logs failures separately.
const SILENT = -1;
setLogLevel(SILENT);
// The pinned version checks the environment before the worker pool's level.
process.env.REPOMIX_LOG_LEVEL = String(SILENT);

export { parseRemoteValue, runDefaultAction } from 'repomix';
