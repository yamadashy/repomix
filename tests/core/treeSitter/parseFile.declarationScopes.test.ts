import { describe, expect, test } from 'vitest';
import { CHUNK_SEPARATOR, parseFile } from '../../../src/core/treeSitter/parseFile.js';
import { createMockConfig } from '../../testing/testUtils.js';

// The declaration patterns match some parents by keyword or field instead of by node
// type, so pin which neighbouring constructs they must and must not reach.
const compress = async (lines: string[], filePath: string): Promise<string[]> => {
  const output = await parseFile(lines.join('\n'), filePath, createMockConfig());
  return (output ?? '').split(`\n${CHUNK_SEPARATOR}\n`).flatMap((chunk) => chunk.split('\n').map((l) => l.trim()));
};

describe('declaration scopes in compressed output', () => {
  test('Ruby keeps calls in class, module and singleton class bodies only', async () => {
    const output = await compress(
      [
        'top_level_call :a',
        'class Foo',
        '  in_class :a',
        '  self.on_receiver :a',
        '  class << self',
        '    in_singleton :a',
        '  end',
        '  def bar',
        '    in_method :a',
        '  end',
        '  other_block do',
        '    in_other_block :a',
        '  end',
        'end',
        'module Baz',
        '  in_module :a',
        '  included do',
        '    in_included :a',
        '    self.on_included_receiver :a',
        '  end',
        '  other.included do',
        '    on_block_receiver :a',
        '  end',
        'end',
      ],
      'foo.rb',
    );

    for (const kept of ['in_class :a', 'in_singleton :a', 'in_module :a', 'in_included :a']) {
      expect(output).toContain(kept);
    }
    for (const dropped of ['top_level_call :a', 'in_method :a', 'in_other_block :a']) {
      expect(output).not.toContain(dropped);
    }
    expect(output.join('\n')).not.toContain('receiver :a');
  });

  test('Elixir does not treat an access expression in a module body as a declaration', async () => {
    const output = await compress(
      [
        'defmodule Foo do',
        '  plug :auth',
        '  opts[:first]',
        '  if dev do',
        '    opts[:second]',
        '    forward "/dev"',
        '  end',
        'end',
      ],
      'foo.ex',
    );

    expect(output).toContain('plug :auth');
    expect(output).toContain('forward "/dev"');
    expect(output.join('\n')).not.toContain('opts[');
  });
});
