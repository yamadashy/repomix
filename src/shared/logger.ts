import util from 'node:util';
import { workerData } from 'node:worker_threads';
import pc from 'picocolors';

export const repomixLogLevels = {
  SILENT: -1, // No output
  ERROR: 0, // error
  WARN: 1, // warn
  INFO: 2, // success, info, log, note
  DEBUG: 3, // debug, trace
} as const;

export type RepomixLogLevel = (typeof repomixLogLevels)[keyof typeof repomixLogLevels];

class RepomixLogger {
  private level: RepomixLogLevel = repomixLogLevels.INFO;
  private outputLevel: 'stdout' | 'stderr' = 'stdout';

  constructor() {
    this.init();
  }

  init() {
    this.setLogLevel(repomixLogLevels.INFO);
    this.setOutputStream('stdout');
  }

  setLogLevel(level: RepomixLogLevel) {
    this.level = level;
  }

  getLogLevel(): RepomixLogLevel {
    return this.level;
  }

  /**
   * Send diagnostics to stderr when stdout carries a pack or MCP JSON-RPC frames.
   * {@link RepomixLogger.error} always uses stderr.
   */
  setOutputStream(stream: 'stdout' | 'stderr') {
    this.outputLevel = stream;
  }

  getOutputStream() {
    return this.outputLevel;
  }

  private write(message: string) {
    if (this.outputLevel === 'stderr') {
      console.error(message);
    } else {
      console.log(message);
    }
  }

  error(...args: unknown[]) {
    if (this.level >= repomixLogLevels.ERROR) {
      console.error(pc.red(this.formatArgs(args)));
    }
  }

  warn(...args: unknown[]) {
    if (this.level >= repomixLogLevels.WARN) {
      this.write(pc.yellow(this.formatArgs(args)));
    }
  }

  success(...args: unknown[]) {
    if (this.level >= repomixLogLevels.INFO) {
      this.write(pc.green(this.formatArgs(args)));
    }
  }

  info(...args: unknown[]) {
    if (this.level >= repomixLogLevels.INFO) {
      this.write(pc.cyan(this.formatArgs(args)));
    }
  }

  log(...args: unknown[]) {
    if (this.level >= repomixLogLevels.INFO) {
      this.write(this.formatArgs(args));
    }
  }

  note(...args: unknown[]) {
    if (this.level >= repomixLogLevels.INFO) {
      this.write(pc.dim(this.formatArgs(args)));
    }
  }

  debug(...args: unknown[]) {
    if (this.level >= repomixLogLevels.DEBUG) {
      this.write(pc.blue(this.formatArgs(args)));
    }
  }

  trace(...args: unknown[]) {
    if (this.level >= repomixLogLevels.DEBUG) {
      this.write(pc.gray(this.formatArgs(args)));
    }
  }

  private formatArgs(args: unknown[]): string {
    return args
      .map((arg) => (typeof arg === 'object' ? util.inspect(arg, { depth: null, colors: true }) : arg))
      .join(' ');
  }
}

export const logger = new RepomixLogger();

export const setLogLevel = (level: RepomixLogLevel) => {
  logger.setLogLevel(level);
};

const isValidLogLevel = (level: number): level is RepomixLogLevel => {
  return (
    level === repomixLogLevels.SILENT ||
    level === repomixLogLevels.ERROR ||
    level === repomixLogLevels.WARN ||
    level === repomixLogLevels.INFO ||
    level === repomixLogLevels.DEBUG
  );
};

export const setLogLevelByWorkerData = (deps = { workerData, env: process.env }) => {
  // Tinypool threads inherit process.env, so prefer the pool's explicit settings.
  // Child processes receive the same settings through the environment alone.
  const data = Array.isArray(deps.workerData) ? deps.workerData[1] : deps.workerData;
  const level = data?.logLevel ?? Number(deps.env.REPOMIX_LOG_LEVEL);
  if (isValidLogLevel(level)) {
    setLogLevel(level);
  }

  const stream = data?.outputStream ?? deps.env.REPOMIX_LOG_STREAM;
  if (stream === 'stdout' || stream === 'stderr') {
    logger.setOutputStream(stream);
  }
};
