import { describe, expect, it } from 'vitest';
import { tokenizeSearch } from '../../website/client/.vitepress/config/searchTokenizer.js';

describe('VitePress local search', () => {
  it.each([
    ['コード圧縮を有効にする', '圧縮'],
    ['リモートリポジトリ', 'リポジ'],
    ['再インストール後', 'インストール'],
    ['如何排除文件', '排除'],
    ['支持私有仓库吗', '私有仓'],
    ['啟用程式碼壓縮', '壓縮'],
  ])('indexes %s for a search for %s', (text, query) => {
    expect(tokenizeSearch(text, 'text')).toEqual(expect.arrayContaining(tokenizeSearch(query)));
  });

  it('keeps the last character searchable without requiring it as a separate query term', () => {
    expect(tokenizeSearch('私有仓库', 'title')).toEqual(['私有', '有仓', '仓库', '库']);
    expect(tokenizeSearch('私有仓库')).toEqual(['私有', '有仓', '仓库']);
    expect(tokenizeSearch('库')).toEqual(['库']);
  });

  it('separates adjacent Latin text and respects punctuation and Unicode code points', () => {
    expect(tokenizeSearch('repomix.config.jsonの設定、--compressオプション')).toEqual([
      'repomix',
      'config',
      'json',
      'の設',
      '設定',
      'compress',
      'オプ',
      'プシ',
      'ショ',
      'ョン',
    ]);
    expect(tokenizeSearch('𠮷野家')).toEqual(['𠮷野', '野家']);
  });

  it('preserves MiniSearch splitting for other scripts, including empty terms used for field length', () => {
    expect(tokenizeSearch('--compress 코드 압축,Komprimierung!', 'text')).toEqual([
      '',
      'compress',
      '코드',
      '압축',
      'Komprimierung',
      '',
    ]);
  });
});
