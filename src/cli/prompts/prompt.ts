import { logger } from '../../shared/logger.js';

// Questions must stay visible even when the logger suppresses informational messages.
export const getPromptOptions = () => ({ output: process[logger.getOutputStream()] });

export class PromptInputClosedError extends Error {}

// Clack leaves the question pending when readline reaches EOF. Abort it so
// terminal prompts keep their cancellation behavior and pipes can report EOF.
export const prompt = async <Options extends { message: string; signal?: AbortSignal }, Result>(
  ask: (options: Options) => Promise<Result>,
  options: Options,
): Promise<Result> => {
  const { stdin } = process;
  const controller = new AbortController();
  const cancel = () => controller.abort();
  stdin.once('end', cancel);
  stdin.once('close', cancel);
  try {
    if (stdin.readableEnded || stdin.destroyed) cancel();
    const answer = await ask({ ...getPromptOptions(), ...options, signal: controller.signal });
    // EOF can arrive in the same turn as a valid answer. Only a cancelled
    // question was left unanswered. Keep Clack off the normal startup path.
    if (!stdin.isTTY && controller.signal.aborted && (await import('@clack/prompts')).isCancel(answer)) {
      const [question] = options.message.split('\n');
      throw new PromptInputClosedError(`Input ended before you answered "${question}"`);
    }
    return answer;
  } finally {
    stdin.off('end', cancel);
    stdin.off('close', cancel);
  }
};
