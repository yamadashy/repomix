import { describe, expect, test } from 'vitest';
import { CHUNK_SEPARATOR, parseFile } from '../../../src/core/treeSitter/parseFile.js';
import { createMockConfig } from '../../testing/testUtils.js';

const compress = (lines: string[], eol = '\n') => parseFile(lines.join(eol), 'component.vue', createMockConfig());
const script = (body: string[], attributes = ' setup lang="ts"') => [`<script${attributes}>`, ...body, '</script>'];

describe('parseFile for Vue: <script setup>', () => {
  test('keeps imports, props, emits, slots and composables and drops function bodies', async () => {
    const result = await compress(
      script([
        "import { computed, ref } from 'vue'",
        '',
        'const props = withDefaults(defineProps<{',
        '  items: string[]',
        '}>(), {',
        '  items: () => {',
        '    return []',
        '  },',
        '})',
        "const emit = defineEmits<{ (e: 'select', id: string): void }>()",
        'defineSlots<{ default(props: { id: string }): unknown }>()',
        'const count = ref(0)',
        'const { data } = useItems(props)',
        'const total = computed(() => {',
        '  const hidden = 1',
        '  return hidden + count.value',
        '})',
        '',
        'onMounted(() => {',
        '  prepare()',
        '  load()',
        '})',
        '',
        'async function select(id: string): Promise<void> {',
        "  emit('select', id)",
        '}',
      ]),
    );

    expect(result).toBe(
      [
        '<script setup lang="ts">',
        "import { computed, ref } from 'vue'",
        '',
        'const props = withDefaults(defineProps<{',
        '  items: string[]',
        '}>(), {',
        '  items: () => {',
        '    return []',
        '  },',
        '})',
        "const emit = defineEmits<{ (e: 'select', id: string): void }>()",
        'defineSlots<{ default(props: { id: string }): unknown }>()',
        'const count = ref(0)',
        'const { data } = useItems(props)',
        'const total = computed(() => {',
        CHUNK_SEPARATOR,
        '})',
        '',
        'onMounted(() => {',
        CHUNK_SEPARATOR,
        '})',
        '',
        'async function select(id: string): Promise<void> {',
        CHUNK_SEPARATOR,
        '}',
        '</script>',
      ].join('\n'),
    );
  });

  test('emits each row once when a kept statement holds more functions', async () => {
    const result = await compress(
      script([
        'const query = useQuery({',
        "  queryKey: ['a'],",
        '  async queryFn() {',
        '    return fetchA()',
        '  },',
        '})',
        'defineProps({',
        '  size: {',
        '    validator(value) {',
        "      return value !== ''",
        '    },',
        '  },',
        '})',
      ]),
    );

    expect(result?.match(/async queryFn\(\)/g)).toHaveLength(1);
    expect(result).not.toContain('fetchA');
    expect(result?.match(/validator\(value\)/g)).toHaveLength(1);
    expect(result).toContain("return value !== ''");
  });

  test('handles two script blocks and lang="tsx"', async () => {
    const result = await compress([
      ...script(['export interface Item {', '  id: string', '}'], ' lang="ts"'),
      '',
      ...script(['const render = () => {', '  return <div class="x">hidden</div>', '}'], ' lang="tsx" setup'),
    ]);

    expect(result).toBe(
      [
        '<script lang="ts">',
        'export interface Item {',
        '  id: string',
        '}',
        '</script>',
        CHUNK_SEPARATOR,
        '<script lang="tsx" setup>',
        'const render = () => {',
        CHUNK_SEPARATOR,
        '}',
        '</script>',
      ].join('\n'),
    );
  });

  test('keeps rows and text aligned after non-ASCII markup and with CRLF', async () => {
    const result = await compress(
      ['<template>', '  <p>日本語 👋</p>', '</template>', ...script(["const label = '挨拶 👋'", 'const n = ref(1)'])],
      '\r\n',
    );

    expect(result).toContain("const label = '挨拶 👋'\r\nconst n = ref(1)");
    expect(result).not.toContain('日本語');
  });
});

describe('parseFile for Vue: Options API', () => {
  test.each([
    ['', 'export default {', '}'],
    [' lang="ts"', 'export default defineComponent({', '})'],
  ])('keeps options and method signatures (<script%s>)', async (attributes, open, close) => {
    const result = await compress(
      script(
        [
          "import Child from './Child.vue';",
          "import './style.css';",
          open,
          "  name: 'Counter',",
          '  components: { Child },',
          '  props: {',
          '    size: {',
          '      type: Array,',
          '      default() {',
          '        return []',
          '      },',
          '    },',
          '  },',
          "  emits: ['change'],",
          '  data() {',
          '    return { count: 0 }',
          '  },',
          '  computed: {',
          "    ...mapState(['user']),",
          '    double() {',
          '      return this.count * 2',
          '    },',
          '  },',
          '  watch: {',
          "    '$route'(to) {",
          '      this.count = to.count',
          '    },',
          '  },',
          '  methods: {',
          '    increment(step) {',
          '      this.count += step',
          '    },',
          '  },',
          close,
        ],
        attributes,
      ),
    );

    for (const kept of [
      "import Child from './Child.vue';",
      "import './style.css';",
      open,
      "  name: 'Counter',",
      '  components: { Child },',
      '      type: Array,',
      "  emits: ['change'],",
      'return { count: 0 }',
      'computed: {',
      "...mapState(['user'])",
      'double()',
      "'$route'(to)",
      'methods: {',
      'increment(step)',
    ]) {
      expect(result).toContain(kept.trim());
    }
    expect(result?.match(/default\(\)/g)).toHaveLength(1);
    expect(result).not.toContain('this.count = to.count');
    expect(result).not.toContain('this.count * 2');
    expect(result).not.toContain('this.count += step');
  });
});

test('parseFile for Vue treats setup() like <script setup>', async () => {
  const result = await compress(
    script(
      [
        'export default defineComponent({',
        '  setup(props) {',
        '    const count = ref(0)',
        '    const add = () => {',
        '      count.value += 1',
        '      log(count.value)',
        '    }',
        '    return { count, add }',
        '  },',
        '})',
      ],
      ' lang="ts"',
    ),
  );

  expect(result).toContain('const count = ref(0)');
  expect(result).toContain('const add = () => {');
  expect(result).toContain('return { count, add }');
  expect(result).not.toContain('count.value += 1');
});

test('parseFile for Vue keeps the first $emit call of each undeclared event', async () => {
  const result = await compress(
    script(
      [
        'export default {',
        '  methods: {',
        '    close(event) {',
        '      this.visible = false;',
        "      this.$emit('close', event);",
        "      this.$emit('close');",
        '    },',
        '  },',
        '};',
      ],
      '',
    ),
  );

  expect(result).toContain(`close(event) {\n${CHUNK_SEPARATOR}\nthis.$emit('close', event);\n${CHUNK_SEPARATOR}\n}`);
  expect(result?.match(/\$emit/g)).toHaveLength(1);
  expect(result).not.toContain('this.visible');
});

test.each([
  ['arrow function', 'setup: () => {'],
  ['function expression', 'setup: function () {'],
])('parseFile for Vue keeps the top level of setup written as an %s', async (_, open) => {
  const result = await compress(
    script(
      ['export default {', open, 'const count = ref(0)', 'const add = () => {', 'count.value++', '}', '}', '}'],
      '',
    ),
  );
  expect(result).toContain('const count = ref(0)');
  expect(result).not.toContain('count.value++');
});

test('parseFile for Vue keeps the default of defineModel', async () => {
  const lines = script(['const model = defineModel({', '  default: () => {', '    return { a: 1 }', '  },', '})']);
  expect(await compress(lines)).toBe(lines.join('\n'));
});

test('parseFile for Vue recognizes quoted option names', async () => {
  const lines = script(['export default {', "'data'() {", 'return { count: 0 }', '},', '}'], '');
  expect(await compress(lines)).toBe(lines.join('\n'));
});

test('parseFile for Vue keeps $emit calls that share rows, end with the body or start with a comment', async () => {
  const lines = script(
    [
      'export default {',
      'mounted() {',
      "this.$emit('a',",
      "1); this.$emit('b')",
      "this.$emit(/* c */ 'c')",
      "this.$emit(/* d */ 'd',",
      '1) },',
      '}',
    ],
    '',
  );
  expect(await compress(lines)).toBe(lines.join('\n'));
});

describe('parseFile for Vue: template and style', () => {
  test('keeps a slot or child component on the row of the template tag', async () => {
    expect(await compress(['<template><slot /></template>'])).toBe('<template><slot /></template>');
    expect(await compress(['<template><Child :a="1" /></template>'])).toBe('<template><Child :a="1" /></template>');
  });

  test('keeps slots, the first use of each child component and comments', async () => {
    const result = await compress([
      '<template>',
      '  <div class="hidden">',
      '    <!-- Header -->',
      '    <BaseCard v-if="open" :title="title">',
      '      <template #header>',
      '        <slot name="header" :title="title" />',
      '      </template>',
      '    </BaseCard>',
      '    <BaseCard />',
      '    <p>{{ message }}</p>',
      '    <el-icon><slot /></el-icon>',
      '  </div>',
      '</template>',
    ]);

    expect(result).toBe(
      [
        '<template>',
        CHUNK_SEPARATOR,
        '<!-- Header -->',
        '<BaseCard',
        CHUNK_SEPARATOR,
        '<slot name="header" :title="title" />',
        CHUNK_SEPARATOR,
        '<el-icon><slot /></el-icon>',
      ].join('\n'),
    );
  });

  test('compresses CSS like a .css file and leaves other style languages whole', async () => {
    const css = ['.a {', '  color: red;', '}'];
    expect(await compress(['<style scoped>', ...css, '</style>'])).toBe('<style scoped>\n.a {');

    const scss = ['<style lang="scss">', ...css, '</style>'];
    expect(await compress(scss)).toBe(scss.join('\n'));
  });
});

describe('parseFile for Vue: blocks it cannot compress stay whole', () => {
  test.each([
    ['empty script', ['<script></script>']],
    ['empty template', ['<template></template>']],
    ['blank template', ['<template>', '', '</template>']],
    ['script with code on the tag row', ['<script>export default {}', '</script>']],
    ['script with a syntax error', script(['const = {', 'function a() {', '  return 1', '}'])],
    ['script without functions', script(['if (ready) {', '  start()', '}'], '')],
    ['script with one-row functions', script(['function f() { start() }', 'const g = () => f()'], '')],
    ['script in an unknown language', script(['f = -> 1'], ' lang="coffee"')],
    ['pug template', ['<template lang="pug">', 'div', '  Child', '</template>']],
    ['template with a syntax error', ['<template>', '  <div', '</template>']],
    ['style with a syntax error', ['<style>', '.a { color: red;', '</style>']],
  ])('%s', async (_, lines) => {
    expect(await compress(lines)).toBe(lines.join('\n'));
  });

  test('keeps a script that follows an unclosed template', async () => {
    const result = await compress(['<template>', '  <Child />', '', ...script(['const a = 1'])]);
    expect(result).toContain('const a = 1');
  });

  test('does not affect the next TypeScript file', async () => {
    await compress(script(['const a = 1']));
    const result = await parseFile('export function f(): void {\n  g();\n}\n', 'next.ts', createMockConfig());
    expect(result).toBe('export function f(): void');
  });
});
