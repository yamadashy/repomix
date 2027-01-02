// MiniSearch splits on whitespace and punctuation, missing words inside Japanese
// and Chinese sentences. Overlapping pairs work without locale dictionaries.
// VitePress serializes this function for the browser, so keep it self-contained.
export const tokenizeSearch = (text: string, fieldName?: string): string[] => {
  const words = text.split(/[\n\r\p{Z}\p{P}]+/u);
  const cjk = /([\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]+)/u;
  return words.flatMap((word) => {
    if (!cjk.test(word)) return [word];

    return word.split(cjk).flatMap((part, index) => {
      if (!part) return [];
      if (index % 2 === 0) return [part];

      const chars = Array.from(part);
      // Index the last character too, so prefix search can find any single character.
      // A longer query only needs the pairs, including when it ends mid-word.
      const count = fieldName ? chars.length : Math.max(1, chars.length - 1);
      return chars.slice(0, count).map((char, i) => char + (chars[i + 1] ?? ''));
    });
  });
};
