import { getCommentRemover, rtrimLines } from '../../src/core/file/fileManipulate.js';

// Fixtures capture comment removal with line-end trimming, before the final file trim.
export const getFixtureRemover = (path: string) => {
  const remove = getCommentRemover(path);
  if (!remove) return null;
  return (content: string) => {
    const stripped = remove(content);
    return stripped === null ? content : rtrimLines(stripped);
  };
};
