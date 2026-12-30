// Node.js 26 can die with SIGILL on arm64 while several worker threads run tree-sitter:
// https://github.com/nodejs/node/issues/67467
// V8 replaces its generic Wasm-to-JS wrapper with a compiled one while other threads may be
// calling it, and publishes the new code before flushing the instruction cache. Without the
// generic wrapper, V8 compiles before the first call, so no other thread can see unflushed code.
//
// Fixed in V8 by https://github.com/v8/v8/commit/42a63bb146721f2175fa7e557594ce698b3d8cbe,
// which Node.js 27 has and no 26.x release has yet. V8 14.x is only in Node.js 25 and 26.
// When a 26.x release includes the fix, skip it here. Delete this file with Node.js 26 support.
const AFFECTED_V8 = /^14\./;

let allowed = false;

/**
 * V8 flags apply to the whole process, so only bin/repomix.cjs calls this. A program that uses
 * Repomix as a library keeps its own flags.
 */
export const allowV8FlagChanges = (): void => {
  allowed = true;
};

const defaultDeps = {
  versions: process.versions as { v8: string; bun?: string },
  arch: process.arch as string,
  setFlags: async (flags: string) => (await import('node:v8')).setFlagsFromString(flags),
};

/**
 * Call before anything in the process instantiates WASM that shares function signatures with
 * tree-sitter: wrappers that already exist keep the old behavior. Not covered: an executable
 * config file that loads WASM itself (for example by calling fetch, or by importing a .ts file
 * from .mjs), because it runs before this.
 *
 * Not called at startup, because changing a flag makes V8 reject its code cache, which made
 * `repomix --version` do 13% more work.
 */
export const avoidWasmWrapperCrash = async (deps = defaultDeps): Promise<void> => {
  // Bun reports a V8 version too, but runs on JavaScriptCore.
  if (!allowed || deps.versions.bun || deps.arch !== 'arm64' || !AFFECTED_V8.test(deps.versions.v8)) {
    return;
  }
  await deps.setFlags('--no-wasm-generic-wrapper');
};
