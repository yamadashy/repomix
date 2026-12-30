// Clack leaves the question pending when readline reaches EOF. Abort it so
// the caller gets the same cancellation symbol as Ctrl+C or Escape.
export const prompt = async <Options extends { message: string; signal?: AbortSignal }, Result>(
  ask: (options: Options) => Promise<Result>,
  options: Options,
): Promise<Result> => {
  const { stdin } = process;
  if (!stdin.isTTY) return ask(options);

  const controller = new AbortController();
  const cancel = () => controller.abort();
  stdin.once('end', cancel);
  stdin.once('close', cancel);
  try {
    if (stdin.readableEnded || stdin.destroyed) cancel();
    const signal = options.signal ? AbortSignal.any([options.signal, controller.signal]) : controller.signal;
    return await ask({ ...options, signal });
  } finally {
    stdin.off('end', cancel);
    stdin.off('close', cancel);
  }
};
