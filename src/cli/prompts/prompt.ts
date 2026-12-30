// Clack leaves the question pending when readline reaches EOF. Abort it so
// the caller gets the same cancellation symbol as Ctrl+C or Escape.
export const prompt = async <Options extends { message: string; signal?: AbortSignal }, Result>(
  ask: (options: Options) => Promise<Result>,
  options: Options,
  { watchPipes = false } = {},
): Promise<Result> => {
  const { stdin } = process;
  if (!stdin.isTTY && !watchPipes) return ask(options);

  const controller = new AbortController();
  const cancel = () => controller.abort();
  stdin.once('end', cancel);
  stdin.once('close', cancel);
  try {
    if (stdin.readableEnded || stdin.destroyed) cancel();
    return await ask({ ...options, signal: controller.signal });
  } finally {
    stdin.off('end', cancel);
    stdin.off('close', cancel);
  }
};
