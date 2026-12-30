/**
 * Progress callbacks are not awaited. A returned promise may still be pending
 * when the operation finishes, and its rejection is ignored. A synchronous
 * throw fails the call in pack, collectFiles, processFiles and runSecurityCheck.
 * Use the operation's `signal` option for cancellation where available.
 */
export type RepomixProgressCallback = (message: string) => void | Promise<void>;
