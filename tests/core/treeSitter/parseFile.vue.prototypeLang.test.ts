import { describe, expect, test } from 'vitest';
import { CHUNK_SEPARATOR, parseFile } from '../../../src/core/treeSitter/parseFile.js';
import { createMockConfig } from '../../testing/testUtils.js';

const compress = (lines: string[]) => parseFile(lines.join('\n'), 'component.vue', createMockConfig());

// A lang attribute named like an Object.prototype member must be treated as an
// unknown language, the same as any other unknown lang name.
describe('parseFile for Vue: lang names that match Object.prototype keys', () => {
  test.each(['constructor', '__proto__'])(
    'leaves a <script lang="%s"> block whole like an unknown language',
    async (lang) => {
      const lines = [
        '<template>',
        '  <div>hi</div>',
        '</template>',
        `<script lang="${lang}">`,
        'f = -> 1',
        '</script>',
      ];
      expect(await compress(lines)).toBe(
        ['<template>', CHUNK_SEPARATOR, `<script lang="${lang}">`, 'f = -> 1', '</script>'].join('\n'),
      );
    },
  );

  test('leaves a <style lang="constructor"> block whole', async () => {
    const lines = ['<style lang="constructor">', '.a { color: red; }', '</style>'];
    expect(await compress(lines)).toBe(lines.join('\n'));
  });
});
