import { describe, expect, test } from 'vitest';
import { getCommentRemover as lookup, removeEmptyLines, rtrimLines } from '../../../src/core/file/fileManipulate.js';
import { getFixtureRemover as getCommentRemover } from '../../testing/commentRemoval.js';

describe('fileManipulate', () => {
  test('registered removers leave line handling to the caller', () => {
    expect(lookup('script.js')?.('a  // note\nb')).toBe('a  \nb');
    expect(lookup('page.php')?.('a  \nb')).toBe('a  \nb');
    expect(lookup('map.mm')?.('<map>  \n</map>')).toBeNull();
  });

  const testCases = [
    {
      name: 'C comment removal',
      ext: '.c',
      input: `
        // Single line comment
        int main() {
          /* Multi-line
             comment */
          return 0;
        }
      `,
      expected: `

        int main() {


          return 0;
        }
`,
    },
    {
      name: 'C++ header file comment removal',
      ext: '.h',
      input: `
        // Single line comment
        #ifndef MY_HEADER_H
        #define MY_HEADER_H
        /* Multi-line
           comment block */
        class MyClass {
          // Method comment
          void method();
          /**
           * Documentation comment
           */
          int value;
        };
        #endif // MY_HEADER_H
      `,
      expected: `

        #ifndef MY_HEADER_H
        #define MY_HEADER_H


        class MyClass {

          void method();



          int value;
        };
        #endif
`,
    },
    {
      name: 'C++ source file comment removal',
      ext: '.cc',
      input: `
        // Single line comment
        #include "myheader.h"
        /* Multi-line
           comment block */
        void MyClass::method() {
          // Implementation comment
          /* Another
             multi-line comment */
          int x = 0; // Inline comment
        }
      `,
      expected: `

        #include "myheader.h"


        void MyClass::method() {



          int x = 0;
        }
`,
    },
    {
      name: 'C++ .cpp file comment removal',
      ext: '.cpp',
      input: `
        // Single line comment
        #include <iostream>
        /* Multi-line
           comment block */
        int main() {
          // Implementation comment
          std::cout << "Hello, world!" << std::endl; // Inline comment
          /* Another
             multi-line comment */
          return 0;
        }
      `,
      expected: `

        #include <iostream>


        int main() {

          std::cout << "Hello, world!" << std::endl;


          return 0;
        }
`,
    },
    {
      name: 'C++ .hpp file comment removal',
      ext: '.hpp',
      input: `
        // Single line comment
        #pragma once
        /* Multi-line
           comment block */
        namespace test {
          // Class comment
          template <typename T>
          class Test {
            /**
             * Documentation comment
             */
            public:
              T value;
          };
        } // namespace test
      `,
      expected: `

        #pragma once


        namespace test {

          template <typename T>
          class Test {



            public:
              T value;
          };
        }
`,
    },
    {
      name: 'C# comment removal',
      ext: '.cs',
      input: `
        // Single line comment
        public class Test {
          /* Multi-line
             comment */
          public void Method() {}
        }
      `,
      expected: `

        public class Test {


          public void Method() {}
        }
`,
    },
    {
      name: 'CSS comment removal',
      ext: '.css',
      input: `
        /* Comment */
        body {
          color: red; /* Inline comment */
        }
      `,
      expected: `

        body {
          color: red;
        }
`,
    },
    {
      name: 'CSS unquoted URL is not treated as a line comment',
      ext: '.css',
      input: `
        @import url(https://fonts.example.com/css?family=Inter);
        .logo {
          background: url(http://example.com/logo.png); /* Logo */
          content: "/* not a comment */";
        }
      `,
      expected: `
        @import url(https://fonts.example.com/css?family=Inter);
        .logo {
          background: url(http://example.com/logo.png);
          content: "/* not a comment */";
        }
`,
    },
    {
      name: 'HTML comment removal',
      ext: '.html',
      input: '<div><!-- Comment -->Content</div>',
      expected: '<div>Content</div>',
    },
    {
      name: 'Java comment removal',
      ext: '.java',
      input: `
        // Single line comment
        public class Test {
          /* Multi-line
             comment */
          public void method() {}
        }
      `,
      expected: `

        public class Test {


          public void method() {}
        }
`,
    },
    {
      name: 'JavaScript comment removal',
      ext: '.js',
      input: `
        // Single line comment
        function test() {
          /* Multi-line
             comment */
          return true;
        }
      `,
      expected: `

        function test() {


          return true;
        }
`,
    },
    {
      name: 'Less comment removal',
      ext: '.less',
      input: `
        // Single line comment
        @variable: #888;
        /* Multi-line
           comment */
        body { color: @variable; }
      `,
      expected: `

        @variable: #888;


        body { color: @variable; }
`,
    },
    {
      name: 'PHP comment removal',
      ext: '.php',
      input: `
        <?php
        // Single line comment
        # Another single line comment
        function test() {
          /* Multi-line
             comment */
          return true;
        }
        ?>
      `,
      expected: `
        <?php


        function test() {


          return true;
        }
        ?>
`,
    },
    {
      name: 'Python comment, docstring removal',
      ext: '.py',
      input: `
        # Single line comment
        def test():
          '''
          docstring
          '''
          return True
        """
        Another docstring
        """
      `,
      // preserveNewlines keeps newlines for line number preservation
      expected: `

        def test():



          return True



`,
    },
    {
      name: 'Python docstring removal mixing string declaration',
      ext: '.py',
      input: `
        var = """
        string variable
        """
        """
        docstring
        """
      `,
      // preserveNewlines keeps newlines for line number preservation
      expected: `
        var = """
        string variable
        """



`,
    },
    {
      name: 'Python comment f-string is not removed',
      ext: '.py',
      input: `
        # Single line comment
        def test():
          f'f-string'
          f"""
          f-string
          """
          return True
      `,
      expected: `

        def test():
          f'f-string'
          f"""
          f-string
          """
          return True
`,
    },
    {
      name: 'Python comment multi-line string literal is not removed',
      ext: '.py',
      input: `
        def test():
          hoge = """
          multi-line
          string
          """
          return True
      `,
      expected: `
        def test():
          hoge = """
          multi-line
          string
          """
          return True
`,
    },
    {
      name: 'Python nested quotes',
      ext: '.py',
      input: `
        """
        '''
        docstring
        '''
        """
      `,
      // preserveNewlines keeps newlines for line number preservation
      expected: `





`,
    },
    {
      name: 'Python nested triple quotes with different types',
      ext: '.py',
      input: `
      def func():
        """
        Outer docstring
        '''
        Inner single quotes
        '''
        Still in outer docstring
        """
        return True
    `,
      // preserveNewlines keeps newlines for line number preservation
      expected: `
      def func():







        return True
`,
    },
    {
      name: 'Python inline comments',
      ext: '.py',
      input: `
      x = 5  # This is an inline comment
      y = 10  # Another inline comment
      z = x + y
    `,
      expected: `
      x = 5
      y = 10
      z = x + y
`,
    },
    {
      name: 'Python multi-line statement with string',
      ext: '.py',
      input: `
      long_string = "This is a long string that spans " \\
                    "multiple lines in the code, " \\
                    "but is actually a single string"
      # Comment after multi-line statement
    `,
      expected: `
      long_string = "This is a long string that spans " \\
                    "multiple lines in the code, " \\
                    "but is actually a single string"

`,
    },
    {
      name: 'Python docstring with triple quotes inside string literals',
      ext: '.py',
      input: `
      def func():
        """This is a docstring"""
        x = "This is not a docstring: '''"
        y = '"""This is also not a docstring: """'
        return x + y
    `,
      expected: `
      def func():

        x = "This is not a docstring: '''"
        y = '"""This is also not a docstring: """'
        return x + y
`,
    },
    {
      name: 'Python mixed comments and docstrings',
      ext: '.py',
      input: `
      # This is a comment
      def func():
        '''
        This is a docstring
        '''
        x = 5  # Inline comment
        """
        This is another docstring
        """
        # Another comment
        return x
    `,
      // preserveNewlines keeps newlines for line number preservation
      expected: `

      def func():



        x = 5




        return x
`,
    },
    {
      name: 'Python f-strings with triple quotes',
      ext: '.py',
      input: `
      x = 10
      y = 20
      f"""
      This f-string contains a calculation: {x + y}
      """
      # Comment after f-string
    `,
      expected: `
      x = 10
      y = 20
      f"""
      This f-string contains a calculation: {x + y}
      """

`,
    },
    {
      name: 'Python escaped hash in string',
      ext: '.py',
      input: `
      text = "This string contains an # escaped hash"
      # This is a real comment
    `,
      expected: `
      text = "This string contains an # escaped hash"

`,
    },
    {
      name: 'Python nested function with docstrings',
      ext: '.py',
      input: `
      def outer():
        """Outer docstring"""
        def inner():
          """Inner docstring"""
          pass
        return inner
    `,
      expected: `
      def outer():

        def inner():

          pass
        return inner
`,
    },
    {
      name: 'Python comment-like content in string',
      ext: '.py',
      input: `
      x = "This is not a # comment"
      y = 'Neither is this # comment'
      z = """
      This is not a # comment
      Neither is this # comment
      """
    `,
      expected: `
      x = "This is not a # comment"
      y = 'Neither is this # comment'
      z = """
      This is not a # comment
      Neither is this # comment
      """
`,
    },
    {
      name: 'Python docstring with backslashes',
      ext: '.py',
      input: `
      def func():
        """
        This docstring has \\ backslashes
        It shouldn't \\""" confuse the parser
        """
        return True
    `,
      // preserveNewlines keeps newlines for line number preservation
      expected: `
      def func():




        return True
`,
    },
    {
      name: 'Python mixed single and double quotes',
      ext: '.py',
      input: `
      x = '""""'  # This is not a docstring start
      y = "'''"  # Neither is this
      """But this is a docstring"""
    `,
      expected: `
      x = '""""'
      y = "'''"

`,
    },
    {
      name: 'Ruby comment removal',
      ext: '.rb',
      input: `
        # Single line comment
        def test
=begin
          Multi-line comment
=end
          true
        end
      `,
      expected: `

        def test



          true
        end
`,
    },
    {
      name: 'Sass comment removal',
      ext: '.sass',
      input: `
        // Single line comment
        $variable: #888
        /* Multi-line
           comment */
        body
          color: $variable
      `,
      expected: `

        $variable: #888


        body
          color: $variable
`,
    },
    {
      name: 'Scala preserves URLs in sbt XML literals and strips trailing comments',
      ext: '.sbt',
      input: 'pomExtra := <url>https://github.com/x</url> // real comment',
      expected: 'pomExtra := <url>https://github.com/x</url>',
    },
    {
      name: 'SCSS comment removal',
      ext: '.scss',
      input: `
        // Single line comment
        $variable: #888;
        /* Multi-line
           comment */
        body { color: $variable; }
      `,
      expected: `

        $variable: #888;


        body { color: $variable; }
`,
    },
    {
      name: 'SQL comment removal',
      ext: '.sql',
      input: `
        -- Single line comment
        SELECT * FROM table WHERE id = 1;
      `,
      expected: `

        SELECT * FROM table WHERE id = 1;
`,
    },
    {
      name: 'SQL preserves dbt tags and strips trailing comments',
      ext: '.sql',
      input: '{#-- note --#}\nselect 1 -- real comment',
      expected: '{#-- note --#}\nselect 1',
    },
    {
      name: 'SQL removes block and line comments but keeps executable comments, hints and strings',
      ext: '.sql',
      input: "/*! SET @x = 1 */; /* block */\nSELECT /*+ MAX_EXECUTION_TIME(1000) */ '/* literal */'; -- line",
      expected: "/*! SET @x = 1 */;\nSELECT /*+ MAX_EXECUTION_TIME(1000) */ '/* literal */';",
    },
    {
      name: 'Swift comment removal',
      ext: '.swift',
      input: `
        // Single line comment
        func test() {
          /* Multi-line
             comment */
          return true
        }
      `,
      expected: `

        func test() {


          return true
        }
`,
    },
    {
      name: 'TOML preserves Jinja tags and strips trailing comments',
      ext: '.toml',
      input: '{# note #}\nname = "demo" # real comment',
      expected: '{# note #}\nname = "demo"',
    },
    {
      name: 'TypeScript comment removal',
      ext: '.ts',
      input: `
        // Single line comment
        function test(): boolean {
          /* Multi-line
             comment */
          return true;
        }
      `,
      expected: `

        function test(): boolean {


          return true;
        }
`,
    },
    {
      name: 'XML comment removal',
      ext: '.xml',
      input: '<root><!-- Comment --><element>Content</element></root>',
      expected: '<root><element>Content</element></root>',
    },
    {
      name: 'Dart comment removal',
      ext: '.dart',
      input: `
        // Single line comment
        void main() {
          /* Multi-line
             comment */
          print('Hello');
        }
      `,
      expected: `

        void main() {


          print('Hello');
        }
`,
    },
    {
      name: 'Go comment removal',
      ext: '.go',
      input: `
        // Single line comment
        func main() {
          /* Multi-line
             comment */
          fmt.Println("Hello")
        }
      `,
      expected: `

        func main() {


          fmt.Println("Hello")
        }
`,
    },
    {
      name: 'Go directives preservation',
      ext: '.go',
      input: `//go:build linux
//go:generate something

package main

import "fmt"

func main() {
    // Regular comment
    s1 := "String with // not a comment"
    s2 := \`raw string with
    // this is not a comment
    /* neither is this */\`

    r := '/' // rune literal

    /*
    Multi-line comment
    */

    fmt.Println("Hello") // end of line comment
}`,
      expected: `//go:build linux
//go:generate something

package main

import "fmt"

func main() {

    s1 := "String with // not a comment"
    s2 := \`raw string with
    // this is not a comment
    /* neither is this */\`

    r := '/'





    fmt.Println("Hello")
}`,
    },
    {
      name: 'Go mixed directives and comments',
      ext: '.go',
      input: `//go:build linux
// This is a comment, not a directive
//go:generate stringer -type=Color
// Another comment
package main`,
      expected: `//go:build linux

//go:generate stringer -type=Color

package main`,
    },
    {
      name: 'Go string literals with comments',
      ext: '.go',
      input: `s := "This is a string with \\"escaped\\" quotes // not a comment"
// This is a comment
r1 := '\\''  // Escaped single quote
r2 := '\\\\'  // Backslash`,
      expected: `s := "This is a string with \\"escaped\\" quotes // not a comment"

r1 := '\\''
r2 := '\\\\'`,
    },
    {
      name: 'Kotlin comment removal',
      ext: '.kt',
      input: `
        // Single line comment
        fun main() {
          /* Multi-line
             comment */
          println("Hello")
        }
      `,
      expected: `

        fun main() {


          println("Hello")
        }
`,
    },
    {
      name: 'Rust comment removal',
      ext: '.rs',
      input: `
        // Single line comment
        fn main() {
          /* Multi-line
             comment */
          println!("Hello");
        }
      `,
      expected: `

        fn main() {


          println!("Hello");
        }
`,
    },
    {
      name: 'Shell script comment removal',
      ext: '.sh',
      input: `
        # Single line comment
        echo "Hello"
      `,
      expected: `

        echo "Hello"
`,
    },
    {
      name: 'YAML comment removal',
      ext: '.yml',
      input: `
        key: value  # Comment
        another_key: another_value
      `,
      expected: `
        key: value
        another_key: another_value
`,
    },
    {
      name: 'Shell parameter expansion is not treated as a comment',
      ext: '.sh',
      input: `base=\${name##*/}
ext=\${name#*.}
count=$#
echo "value # not a comment"
grep '# literal' file
value=1  # real comment`,
      expected: `base=\${name##*/}
ext=\${name#*.}
count=$#
echo "value # not a comment"
grep '# literal' file
value=1`,
    },
    {
      name: 'YAML unquoted hash in value is preserved',
      ext: '.yaml',
      input: `repo: https://github.com/a/b#readme
color: "#ff0000"
name: value  # trailing comment
# full line comment
plain: keep#this`,
      expected: `repo: https://github.com/a/b#readme
color: "#ff0000"
name: value

plain: keep#this`,
    },
    {
      name: 'Shell heredoc body is preserved verbatim',
      ext: '.sh',
      input: `cat <<'EOF'
# not a comment, this is heredoc content
value # also literal
EOF
echo done  # real comment`,
      expected: `cat <<'EOF'
# not a comment, this is heredoc content
value # also literal
EOF
echo done`,
    },
    {
      name: 'Shell commented-out heredoc opener does not start a heredoc',
      ext: '.sh',
      input: '# example: cat <<EOF\necho hello  # real comment',
      expected: '\necho hello',
    },
    {
      name: 'YAML block scalar body is preserved verbatim',
      ext: '.yaml',
      input: `message: |
  # not a comment
  keep # this too
summary: value  # real comment`,
      expected: `message: |
  # not a comment
  keep # this too
summary: value`,
    },
    {
      name: 'YAML apostrophe in plain scalar does not disable comment stripping',
      ext: '.yaml',
      input: `note: it's fine  # trailing comment
next: value  # another comment`,
      expected: `note: it's fine
next: value`,
    },
    {
      name: 'YAML plain scalar ending in pipe is not treated as a block scalar',
      ext: '.yaml',
      input: `filter: a |
  nested: value  # real comment`,
      expected: `filter: a |
  nested: value`,
    },
    {
      name: 'Shell command substitution, case pattern, and escaped hash are not comments',
      ext: '.sh',
      input: `x=$(ls | grep -v "#")  # real comment
case $x in
  a) echo "#1" ;;  # real comment
esac
echo \\# literal  # real comment
f() {
  echo "\${1:-#}"  # real comment
}`,
      expected: `x=$(ls | grep -v "#")
case $x in
  a) echo "#1" ;;
esac
echo \\# literal
f() {
  echo "\${1:-#}"
}`,
    },
    {
      name: 'Shell herestring and ANSI-C quoting are not treated as heredoc or comment',
      ext: '.sh',
      input: `cat <<< "#not heredoc"  # real comment
printf $'a#b\\n'  # real comment
echo done  # real comment`,
      expected: `cat <<< "#not heredoc"
printf $'a#b\\n'
echo done`,
    },
    {
      name: 'Shell heredoc with <<- strips leading tabs when matching the delimiter',
      ext: '.sh',
      input: `cat <<-EOF
\t# body
\tEOF
echo done  # real comment`,
      expected: `cat <<-EOF
\t# body
\tEOF
echo done`,
    },
    {
      name: 'Shell heredoc with CRLF line endings closes at its delimiter',
      ext: '.sh',
      input: 'cat <<EOF\r\nbody\r\nEOF\r\n# comment',
      expected: 'cat <<EOF\nbody\nEOF\n',
    },
    {
      name: 'Shell heredoc in an LF file does not close on a delimiter followed by CR',
      ext: '.sh',
      input: 'cat <<EOF\nEOF\r\n# keep\nEOF\n# comment',
      expected: 'cat <<EOF\nEOF\n# keep\nEOF\n',
    },
    {
      name: 'Shell double-quoted string spanning lines keeps hash inside',
      ext: '.sh',
      input: `x="a
b # not a comment"  # real comment
echo $x  # real comment`,
      expected: `x="a
b # not a comment"
echo $x`,
    },
    {
      name: 'YAML doubled single quote escape does not break quote tracking',
      ext: '.yaml',
      input: `a: 'It''s ok'  # real comment
b: 1  # real comment`,
      expected: `a: 'It''s ok'
b: 1`,
    },
    {
      name: 'YAML flow collections and quoted keys keep hash inside',
      ext: '.yaml',
      input: `a: [1, 2]  # real comment
b: {x: "#y"}  # real comment
"k#1": v  # real comment
c: &base !!str v  # real comment`,
      expected: `a: [1, 2]
b: {x: "#y"}
"k#1": v
c: &base !!str v`,
    },
    {
      name: 'YAML preserves Ruby interpolation in ERB tags and strips trailing comments',
      ext: '.yml',
      input: `name: <%= "Category #{i}" %>
<%
  title = "Title #{i}"
%>
title: <%= title %>  # real comment`,
      expected: `name: <%= "Category #{i}" %>
<%
  title = "Title #{i}"
%>
title: <%= title %>`,
    },
    {
      name: 'YAML folded scalar and nested list block scalar end at dedent',
      ext: '.yaml',
      input: `a: >
  line # kept
b: 2  # real comment
x:
  - |
    # kept
  - y  # real comment`,
      expected: `a: >
  line # kept
b: 2
x:
  - |
    # kept
  - y`,
    },
    {
      name: 'YAML document markers and multi-line double-quoted scalar',
      ext: '.yaml',
      input: `---  # real comment
a: "x
  y"  # real comment
...  # real comment`,
      expected: `---
a: "x
  y"
...`,
    },
    {
      name: 'Vue file comment removal',
      ext: '.vue',
      input: `
        <template>
          <!-- HTML comment -->
          <div>{{ message }}</div>
        </template>
        <script>
        // JavaScript comment
        export default {
          data() {
            return {
              message: 'Hello'
            }
          }
        }
        </script>
        <style>
        /* CSS comment */
        .test { color: red; }
        </style>
      `,
      expected: `
        <template>

          <div>{{ message }}</div>
        </template>
        <script>

        export default {
          data() {
            return {
              message: 'Hello'
            }
          }
        }
        </script>
        <style>

        .test { color: red; }
        </style>
`,
    },
    {
      name: 'Svelte file comment removal',
      ext: '.svelte',
      input: `
        <!-- HTML comment -->
        <div>{message}</div>
        <script>
        // JavaScript comment
        let message = 'Hello';
        </script>
        <style>
        /* CSS comment */
        div { color: red; }
        </style>
      `,
      expected: `

        <div>{message}</div>
        <script>

        let message = 'Hello';
        </script>
        <style>

        div { color: red; }
        </style>
`,
    },
    {
      name: 'C++ triple slash comment removal (.cpp)',
      ext: '.cpp',
      input: `
        /// Triple slash documentation comment
        #include <iostream>
        // Single line comment
        int main() {
          std::cout << "Hello, world!" << std::endl; /// Inline triple slash comment
          return 0; // Normal comment
        }
      `,
      expected: `

        #include <iostream>

        int main() {
          std::cout << "Hello, world!" << std::endl;
          return 0;
        }
`,
    },
    {
      name: 'C++ triple slash comment removal (.hpp)',
      ext: '.hpp',
      input: `
        /// Class documentation with triple slash
        class Test {
          public:
            /// Method documentation
            void method();
            int value; /// Variable documentation
        };
      `,
      expected: `

        class Test {
          public:

            void method();
            int value;
        };
`,
    },
    {
      name: 'C++ triple slash comment removal',
      ext: '.cpp',
      input: `
        /// This is a triple slash comment.\n        int foo = 1; /// Another triple slash comment.\n// Regular single line comment\n/* Multi-line\n   comment */\nint bar = 2; /// Comment with trailing spaces  \n`,
      expected: `

        int foo = 1;\n\n\n\nint bar = 2;\n`,
    },
  ];

  for (const { name, ext, input, expected } of testCases) {
    test(name, () => {
      const removeComments = getCommentRemover(`test${ext}`);
      expect(removeComments?.(input)).toBe(expected);
    });
  }

  test('Unsupported file type', () => {
    const removeComments = getCommentRemover('test.unsupported');
    expect(removeComments).toBeNull();
  });

  test.each([
    ['.rs', `const MESSAGE: &'static str = "can't reach https://example.com";`],
    ['.rs', 'let text = r#"say "hi" // twice"#;'],
    ['.kt', 'val text = """raw // text"""'],
    ['.kt', `val text = "value: \${format("//")}"`],
    ['.dart', "final slash = r'\\';"],
    ['.dart', "final text = '''raw // text''';"],
  ])('keeps language-specific strings in %s: %s', (ext, code) => {
    const removeComments = getCommentRemover(`test${ext}`);
    expect(removeComments?.(`${code} // remove`)).toBe(code);
  });

  test('removes nested block comments in Rust', () => {
    const removeComments = getCommentRemover('test.rs');
    expect(removeComments?.('let x = /* outer /* inner */ outer */42;')).toBe('let x = 42;');
  });

  test.each([
    ['.go', 'a, b := "", "//"', '//'],
    ['.java', 'String a = "", b = "//";', '//'],
    ['.c', 'const char *a = "", *b = "//";', '//'],
    ['.cs', 'string a = "", b = "//";', '//'],
    ['.swift', 'let a = "", b = "//"', '//'],
    ['.py', 'a, b = "", "#"', '#'],
    ['.rb', 'a, b = "", "#"', '#'],
    ['.php', '<?php $a = ""; $b = "//";', '//'],
    ['.sql', "SELECT '', '--';", '--'],
  ])('keeps a comment marker in a string after an empty string in %s', (ext, code, marker) => {
    const removeComments = getCommentRemover(`test${ext}`);
    expect(removeComments?.(`${code} ${marker} remove`)).toBe(code);
  });

  test('keeps PHP attributes', () => {
    const removeComments = getCommentRemover('test.php');
    expect(removeComments?.('<?php\n#[Attr]\nclass A {} // remove')).toBe('<?php\n#[Attr]\nclass A {}');
  });

  test('keeps markup in PHP files without an opening tag', () => {
    const removeComments = getCommentRemover('test.php');
    expect(removeComments?.('<p>// text #1</p>  \n')).toBe('<p>// text #1</p>\n');
  });

  test('strips comments inside PHP short echo tags and keeps surrounding markup', () => {
    const removeComments = getCommentRemover('test.php');
    expect(removeComments?.('<p>// <?= $value // remove\n?> #1</p>')).toBe('<p>// <?= $value\n?> #1</p>');
  });

  test('keeps protocol-relative URLs in Vue CSS and Less styles', () => {
    const removeComments = getCommentRemover('App.vue');
    const rule = '.a { background: url(//cdn.example.com/a.png); }';
    const input = `<style>${rule} /* remove */\n</style>\n<style lang="less">${rule} // remove\n</style>`;
    expect(removeComments?.(input)).toBe(`<style>${rule}\n</style>\n<style lang="less">${rule}\n</style>`);
  });

  test('Sass comments include indented lines and end when indentation returns', () => {
    const input = '// Disabled\n  color: red\n/* Notes\n  More details\nbody\n  color: blue';
    expect(getCommentRemover('style.sass')?.(input)).toBe('\n\n\n\nbody\n  color: blue');
  });

  test('SCSS keeps indented code after a line comment', () => {
    const input = '// Theme\n  body { color: blue; }';
    expect(getCommentRemover('style.scss')?.(input)).toBe('\n  body { color: blue; }');
  });

  describe('SCSS, Sass and Less keep unquoted url() values', () => {
    // These profiles have real `//` line comments, so an unquoted `url(http://...)` used to
    // be cut at its `//` together with the rest of the line.
    test.each(['.scss', '.sass', '.less'])('keeps absolute and protocol-relative URLs in %s', (ext) => {
      const removeComments = getCommentRemover(`test${ext}`);
      expect(removeComments?.('--cdn-url: https://example.org')).toBe('--cdn-url: https://example.org');
      const input = [
        '.a { background: url(http://example.com/a.png); } // trailing',
        '.b { background: url( https://example.com/b.png ) no-repeat; }',
        '.c { background: URL(//cdn.example.com/c.png), url(//cdn.example.com/d.png); }',
        '// whole-line comment with url(http://example.com/gone.png)',
        '/* block comment url(http://example.com/gone.png) */',
        '.d { background: url(\'http://example.com/e.png\'); content: "// not a comment"; }',
      ].join('\n');
      expect(removeComments?.(input)).toBe(
        [
          '.a { background: url(http://example.com/a.png); }',
          '.b { background: url( https://example.com/b.png ) no-repeat; }',
          '.c { background: URL(//cdn.example.com/c.png), url(//cdn.example.com/d.png); }',
          '',
          '',
          '.d { background: url(\'http://example.com/e.png\'); content: "// not a comment"; }',
        ].join('\n'),
      );
    });

    test('does not confuse file content that looks like a placeholder', () => {
      const removeComments = getCommentRemover('test.scss');
      const input = '$x: __REPOMIX_URL_0__; // comment\n.a { background: url(http://example.com/a.png); }';
      expect(removeComments?.(input)).toBe('$x: __REPOMIX_URL_0__;\n.a { background: url(http://example.com/a.png); }');
    });
    test('keeps code after a block comment that mentions `url(`', () => {
      const removeComments = getCommentRemover('test.scss');
      const input = '/* The url( prefix */ .a { color: rgb(1, 2, 3); }';
      expect(removeComments?.(input)).toBe(' .a { color: rgb(1, 2, 3); }');
    });

    test.each(['.scss', '.sass', '.less'])('keeps the line break of a commented-out url( in %s', (ext) => {
      const removeComments = getCommentRemover(`test${ext}`);
      expect(removeComments?.('//url(\na)\ny')).toBe('\na)\ny');
    });

    test.each(['.scss', '.sass', '.less'])('keeps an unquoted URL after a line break in %s', (ext) => {
      const removeComments = getCommentRemover(`test${ext}`);
      const input = '.a { background: url(\nhttp://example.com/a.png); color: red; }';
      expect(removeComments?.(input)).toBe(input);
    });

    test('keeps an unquoted URL that contains `*/`', () => {
      const removeComments = getCommentRemover('test.scss');
      const input = '.a { background: url(https://example.com/a*/b.png); color: red; }';
      expect(removeComments?.(input)).toBe(input);
    });
    test('stays fast on many unclosed block comment openers', () => {
      const removeComments = getCommentRemover('test.scss');
      const input = `// ${'/* '.repeat(256_000)}\n.a { color: red; }`;
      const start = performance.now();
      expect(removeComments?.(input)).toBe('\n.a { color: red; }');
      expect(performance.now() - start).toBeLessThan(2000);
    });
  });

  describe('Vue and Svelte strip each section with its own language', () => {
    test('keeps `//` in Vue markup and style, and keeps script tag attributes', () => {
      const removeComments = getCommentRemover('App.vue');
      const input = `<template>
  <!-- HTML comment -->
  <p>Visit http://example.com today</p>
  <img src=http://example.com/a.png>
</template>
<script setup lang="ts" generic="T extends Record<string, unknown>">
// JavaScript comment
const url = 'http://example.com'; /* block */
</script>
<style scoped>
/* CSS comment */
.a { background: url(http://example.com/a.png); }
</style>`;
      expect(removeComments?.(input)).toBe(`<template>

  <p>Visit http://example.com today</p>
  <img src=http://example.com/a.png>
</template>
<script setup lang="ts" generic="T extends Record<string, unknown>">

const url = 'http://example.com';
</script>
<style scoped>

.a { background: url(http://example.com/a.png); }
</style>`);
    });

    test('strips `//` comments in a Vue style block with lang="scss" but keeps its URLs', () => {
      const removeComments = getCommentRemover('App.vue');
      const input = `<style lang="scss">
// SCSS comment
.a { background: url(//cdn.example.com/a.png); }
</style>
<style lang="less">
.b { background: url(https://example.com/b.png); } // Less comment
</style>
<style>
.c { color: red; } // not a CSS comment, kept as-is
</style>`;
      expect(removeComments?.(input)).toBe(`<style lang="scss">

.a { background: url(//cdn.example.com/a.png); }
</style>
<style lang="less">
.b { background: url(https://example.com/b.png); }
</style>
<style>
.c { color: red; } // not a CSS comment, kept as-is
</style>`);
    });

    test('keeps `//` in Svelte markup', () => {
      const removeComments = getCommentRemover('App.svelte');
      const input = `<script lang="ts">
  // JavaScript comment
  let href = 'https://example.com';
</script>

<!-- HTML comment -->
<a {href}>Docs at https://example.com/docs</a>
<svelte:head>
  <link rel="stylesheet" href=//cdn.example.com/a.css>
</svelte:head>

<style>
  a { background: url(http://example.com/a.png); }
</style>`;
      expect(removeComments?.(input)).toBe(`<script lang="ts">

  let href = 'https://example.com';
</script>


<a {href}>Docs at https://example.com/docs</a>
<svelte:head>
  <link rel="stylesheet" href=//cdn.example.com/a.css>
</svelte:head>

<style>
  a { background: url(http://example.com/a.png); }
</style>`);
    });

    test('treats a commented-out script as markup', () => {
      const removeComments = getCommentRemover('App.vue');
      const input = '<!-- <script>const a = 1;</script> -->\n<p>http://example.com</p>';
      expect(removeComments?.(input)).toBe('\n<p>http://example.com</p>');
    });
    test('does not treat a hyphenated component such as <style-preview> as a style block', () => {
      const removeComments = getCommentRemover('App.vue');
      const input =
        '<template><style-preview>Preview</style-preview></template>\n<style lang="scss">// comment\n.a{color:red}</style>';
      expect(removeComments?.(input)).toBe(
        '<template><style-preview>Preview</style-preview></template>\n<style lang="scss">\n.a{color:red}</style>',
      );
    });
  });

  describe('JS-family files keep `//` and `/*` that are not comments (#2044)', () => {
    test.each(['.js', '.ts', '.tsx', '.mjsx', '.mtsx'])('keeps a URL after an empty string literal in %s', (ext) => {
      const removeComments = getCommentRemover(`test${ext}`);
      const input = "const a = '';\nconst b = 'https://example.com'; // docs";
      expect(removeComments?.(input)).toBe("const a = '';\nconst b = 'https://example.com';");
    });

    test.each(['.js', '.ts', '.tsx'])('keeps regex literals and template literals in %s', (ext) => {
      const removeComments = getCommentRemover(`test${ext}`);
      const input = [
        "const quote = /'/;",
        "const url = 'https://example.com'; // trailing",
        'const re = /[/*]/;',
        'const kept = 1;',
        '/* real */',
        'const Box = styled.div`background: url(//cdn.example.com/a.png);`;',
      ].join('\n');
      expect(removeComments?.(input)).toBe(
        [
          "const quote = /'/;",
          "const url = 'https://example.com';",
          'const re = /[/*]/;',
          'const kept = 1;',
          '',
          'const Box = styled.div`background: url(//cdn.example.com/a.png);`;',
        ].join('\n'),
      );
    });

    test.each(['.js', '.ts', '.tsx'])('keeps code after dividing an object literal in %s', (ext) => {
      const removeComments = getCommentRemover(`test${ext}`);
      const input = "const n = {} / 2; const glob = 'src/foo/*'; const keep = 1; // comment";
      expect(removeComments?.(input)).toBe("const n = {} / 2; const glob = 'src/foo/*'; const keep = 1;");
    });

    test('keeps stripping comments after a generic arrow when a later tag starts with its name in .tsx', () => {
      const removeComments = getCommentRemover('App.tsx');
      const input =
        'const f = <T extends unknown>(x: T) => x; // comment\nconst A = () => <Table>https://example.com</Table>; // comment2';
      expect(removeComments?.(input)).toBe(
        'const f = <T extends unknown>(x: T) => x;\nconst A = () => <Table>https://example.com</Table>;',
      );
    });

    test.each(['.js', '.ts'])('keeps code after dividing a function expression in %s', (ext) => {
      const removeComments = getCommentRemover(`test${ext}`);
      const input = "const n = function(){} / 2; const glob = 'src/foo/*';\nrun(); // comment";
      expect(removeComments?.(input)).toBe("const n = function(){} / 2; const glob = 'src/foo/*';\nrun();");
    });

    // `await` and `yield` are plain identifiers in a sloppy-mode script, so a `/` after them
    // is a division, not the start of a regex.
    test.each([
      "const await = 2; const n = await / 2; const glob = 'src/foo/*'; const keep = 1;",
      "var yield = 4; var n = yield / 2; var glob = 'src/foo/*'; var keep = 1;",
    ])('keeps code after dividing an identifier named like a keyword in .cjs: %s', (code) => {
      const removeComments = getCommentRemover('test.cjs');
      expect(removeComments?.(`${code} // comment`)).toBe(code);
    });

    test('keeps code after dividing a TypeScript instantiation expression on a computed member', () => {
      const removeComments = getCommentRemover('test.ts');
      const input = "const n = arr[0]<T> / 2; const glob = 'src/foo/*'; run(); /* end */";
      expect(removeComments?.(input)).toBe("const n = arr[0]<T> / 2; const glob = 'src/foo/*'; run();");
    });

    test('keeps code after dividing an assigned `await` identifier in .cjs', () => {
      const removeComments = getCommentRemover('test.cjs');
      const input = "await = 4; const n = await / 2 + 1; const glob = 'src/foo/*'; run(); /* end */";
      expect(removeComments?.(input)).toBe("await = 4; const n = await / 2 + 1; const glob = 'src/foo/*'; run();");
    });

    // Dropping a block comment between two words must not join them into one identifier.
    test.each([
      ['const t = typeof/* note */value;', 'const t = typeof value;'],
      ['const s = `${typeof/* note */value}`;', 'const s = `${typeof value}`;'],
    ])('keeps words apart when stripping %s', (input, expected) => {
      expect(getCommentRemover('test.js')?.(input)).toBe(expected);
    });

    test('keeps strings after a TSX interface call signature', () => {
      const removeComments = getCommentRemover('App.tsx');
      const input = "interface F { <T>(x: T): T }\nconst s = '{/* keep */}'; // bye";
      expect(removeComments?.(input)).toBe("interface F { <T>(x: T): T }\nconst s = '{/* keep */}';");
    });

    test.each(['function(){}', 'class {}'])('keeps code after dividing an arrow body `%s` in .js', (body) => {
      const removeComments = getCommentRemover('test.js');
      const code = `const n = x => ${body} / 2; const glob = 'src/foo/*'; run();`;
      expect(removeComments?.(`${code} /* end */`)).toBe(code);
    });

    test.each([
      "const n = value as Size<<T>(x: T) => T> / 2; const glob = 'src/foo/*'; run();",
      "const n = value as Size<1e+5> / 2; const glob = 'src/foo/*'; run();",
    ])('keeps code after dividing a type assertion with complex type arguments in .ts: %s', (code) => {
      expect(getCommentRemover('test.ts')?.(`${code} // comment`)).toBe(code);
    });

    // `await /re/` after a concise arrow or inside a typed generic arrow is a regex, not a division.
    test.each([
      ['test.js', 'async function f(){x=>x\nawait /[//]/}\n// comment', 'async function f(){x=>x\nawait /[//]/}\n'],
      [
        'test.ts',
        'async function f(){let x:()=>T\nawait /[//]/}\n// comment',
        'async function f(){let x:()=>T\nawait /[//]/}\n',
      ],
      [
        'App.tsx',
        'const f = async <T,>(x: T): T => { await /[//]/.test(s); }; // comment',
        'const f = async <T,>(x: T): T => { await /[//]/.test(s); };',
      ],
    ])('keeps an awaited regex in %s', (fileName, input, expected) => {
      expect(getCommentRemover(fileName)?.(input)).toBe(expected);
    });

    test('keeps an HTML-like comment line in a .js script and strips the next comment', () => {
      const removeComments = getCommentRemover('test.js');
      expect(removeComments?.('a <!--b; /* ok */\nrun(); // bye')).toBe('a <!--b; /* ok */\nrun();');
    });

    test('keeps JSX text after a TSX function with a generic return type and still strips real comments', () => {
      const removeComments = getCommentRemover('Page.tsx');
      const page =
        'async function Page(): Promise<JSX.Element> {\n  return <p>\n    See https://example.org\n  </p>;\n}\n';
      expect(removeComments?.(`// header\n${page}`)).toBe(`\n${page}`);
    });

    test('keeps all code after type arguments holding a call in .ts', () => {
      const removeComments = getCommentRemover('test.ts');
      const input = 'const r = a<(f)()> /[//]/;\nrun();\n';
      expect(removeComments?.(input)).toBe(input);
    });

    // strip-comments 2.5.8 keeps a comment when another reading of the line could make it part
    // of a regex. No code is lost, but this comment after `f<T>/x` stays.
    test('keeps a comment on a line with an ambiguous slash in .ts', () => {
      const removeComments = getCommentRemover('test.ts');
      const input = 'const y = f<T>/x; // comment\nconst z = 1; // comment2\n';
      expect(removeComments?.(input)).toBe('const y = f<T>/x; // comment\nconst z = 1;\n');
    });

    test('strips a comment after a TSX element with a function type argument', () => {
      const removeComments = getCommentRemover('App.tsx');
      const input = 'const x = <Box<() => void> />;\n// comment\nrun();';
      expect(removeComments?.(input)).toBe('const x = <Box<() => void> />;\n\nrun();');
    });

    test('keeps stripping comments after a generic arrow and a JSX tag of the same name in .tsx', () => {
      const removeComments = getCommentRemover('App.tsx');
      const input = 'const f = <T extends unknown>(x: T) => x; // comment\nconst A = () => <T>hello</T>; // comment2';
      expect(removeComments?.(input)).toBe('const f = <T extends unknown>(x: T) => x;\nconst A = () => <T>hello</T>;');
    });

    // `f<T>/x` is type arguments and a division in TypeScript, but `a<b>/[//]/` is a comparison
    // and a regex in JavaScript, so the scanner must know which language it reads. Read in the
    // wrong language, either input keeps its `// comment`.
    const tsInput = "const y = f<T>/x; const g = 'a/*b'; // comment\nconst z = 1; // comment2";
    const tsOutput = "const y = f<T>/x; const g = 'a/*b';\nconst z = 1;";
    const jsInput = 'const y = a<b>/[//]/.test(s); // comment\nconst z = 1; // comment2';
    const jsOutput = 'const y = a<b>/[//]/.test(s);\nconst z = 1;';
    test.each([
      ...['test.ts', 'App.tsx', 'test.mts', 'test.cts', 'App.mtsx'].map((fileName) => [fileName, tsInput, tsOutput]),
      ...['test.js', 'App.jsx', 'test.mjs', 'test.cjs', 'App.mjsx'].map((fileName) => [fileName, jsInput, jsOutput]),
      ['App.vue', `<script lang="tsx">\n${tsInput}\n</script>`, `<script lang="tsx">\n${tsOutput}\n</script>`],
    ])('reads `<...>/` by the language of %s', (fileName, input, expected) => {
      expect(getCommentRemover(fileName)?.(input)).toBe(expected);
    });

    test.each(['.js', '.jsx', '.mjs', '.cjs', '.tsx', '.mjsx', '.mtsx'])('keeps `//` in JSX text in %s', (ext) => {
      const removeComments = getCommentRemover(`App${ext}`);
      const input = 'const App = () => <p>Docs at https://example.com</p>; // comment';
      expect(removeComments?.(input)).toBe('const App = () => <p>Docs at https://example.com</p>;');
    });

    test.each(['.ts', '.mts', '.cts'])('reads `<T>value` in a %s file as a type assertion, not JSX', (ext) => {
      const removeComments = getCommentRemover(`test${ext}`);
      const input = "const a = <string>b; // comment\nconst c = 'https://example.com';";
      expect(removeComments?.(input)).toBe("const a = <string>b;\nconst c = 'https://example.com';");
    });

    test.each([
      ['App.vue', '<script setup lang="ts">'],
      ['App.svelte', '<script lang="ts">'],
      ['App.vue', '<script>'],
    ])('keeps a URL after an empty string literal in the script of %s (%s)', (fileName, openTag) => {
      const removeComments = getCommentRemover(fileName);
      const input = `${openTag}\nconst a = '';\nconst b = 'https://example.com'; // docs\nconst re = /[/*]/;\n</script>`;
      expect(removeComments?.(input)).toBe(
        `${openTag}\nconst a = '';\nconst b = 'https://example.com';\nconst re = /[/*]/;\n</script>`,
      );
    });

    test.each([
      '<script lang="typescript">',
      '<script data-lang="tsx" lang="ts">',
      `<script title="x lang='tsx'" lang="ts">`,
    ])('reads `<T>value` as a type assertion in a Svelte script opened by %s', (openTag) => {
      const removeComments = getCommentRemover('App.svelte');
      // The `f<T>/x` line keeps its comment unless the script is also read as TypeScript.
      const input = `${openTag}\nconst value = <Foo | Bar>x; // comment\nconst y = f<T>/x; const g = 'a/*b'; // comment2\n</script>`;
      expect(removeComments?.(input)).toBe(
        `${openTag}\nconst value = <Foo | Bar>x;\nconst y = f<T>/x; const g = 'a/*b';\n</script>`,
      );
    });

    test.each(['<script lang="tsx">', '<script>'])('keeps JSX text in a Vue script opened by %s', (openTag) => {
      const removeComments = getCommentRemover('App.vue');
      const input = `${openTag}\nconst v = <p>Docs at https://example.com</p>; // comment\n</script>`;
      expect(removeComments?.(input)).toBe(`${openTag}\nconst v = <p>Docs at https://example.com</p>;\n</script>`);
    });

    test('leaves Python comment removal unchanged', () => {
      const removeComments = getCommentRemover('test.py');
      const input = [
        '# comment',
        "url = 'https://example.com'  # trailing",
        'def f():',
        '    """docstring"""',
        "    return ''",
      ].join('\n');
      expect(removeComments?.(input)).toBe(
        ['', "url = 'https://example.com'", 'def f():', '', "    return ''"].join('\n'),
      );
    });
  });

  describe('JS/TS module extension variants', () => {
    // .mjs/.cjs/.mjsx/.mts/.cts/.mtsx are ESM/CommonJS variants of .js/.ts and are
    // treated as JavaScript/TypeScript everywhere else (tree-sitter languageConfig,
    // skill stats), so comment stripping must resolve a comment remover for them too.
    test.each(['.mjs', '.cjs', '.mjsx', '.mts', '.cts', '.mtsx'])('resolves a comment remover for %s', (ext) => {
      expect(getCommentRemover(`test${ext}`)).not.toBeNull();
    });

    test('strips comments from a .mjs file', () => {
      const removeComments = getCommentRemover('eslint.config.mjs');
      const input = 'const a = 1; // inline\n/* block */\nexport default a;';
      expect(removeComments?.(input)).toBe('const a = 1;\n\nexport default a;');
    });
  });

  describe('file names and ambiguous extensions', () => {
    test.each([
      ['app/CONFIG.RU', '.rb'],
      ['build/DOCKERFILE', '.dockerfile'],
      ['containerfile', '.dockerfile'],
      ['MAKEFILE', '.mk'],
      ['GNUmakefile', '.mk'],
      ['Makefile.am', '.mk'],
      ['CMAKELISTS.TXT', '.cmake'],
      ['ci/JENKINSFILE', '.groovy'],
      ...['Gemfile', 'Rakefile', 'Podfile', 'Vagrantfile', 'Brewfile', 'Fastfile'].map((name) => [
        name.toUpperCase(),
        '.rb',
      ]),
    ])('matches %s by basename', (name, extension) => {
      expect(lookup(name)).toBe(lookup(`example${extension}`));
    });

    test.each([
      '.r',
      '.js',
      'Dockerfile.md',
      'Dockerfile.mdx',
      'Dockerfile.rst',
      'DOCKERFILE.TXT',
      'Makefile.md',
      'NotDockerfile.dev',
      'Gemfile.lock',
    ])('leaves %s alone', (name) => expect(getCommentRemover(name)).toBeNull());

    test.each([
      '#import "Foo.h"',
      '# include <stdio.h>',
      '@implementation Foo',
      '@interface Foo',
      '@class Foo',
      '@protocol Foo',
    ])('selects Objective-C for %s even with a percent line', (marker) => {
      const source = `% text\n  ${marker}`;
      expect(getCommentRemover('View.M')?.(`${source} // drop`)).toBe(source);
    });

    test.each([
      ['unknown.m', 'x = 1; % keep'],
      ['unknown.m', '% text\n// keep'],
      ['Dockerfile.py', 'FROM alpine'],
      ['dockerfile.js', 'const x = 1;'],
      ['script.pl', 'print 1;'],
      ['rules.pl', 'rule(X) :- fact(X). # keep'],
    ])('handles long runs of blank lines in %s', (name, lastLine) => {
      const content = '\n'.repeat(100_000) + lastLine;
      expect(getCommentRemover(name)?.(content)).toBe(content);
    });

    test.each(['%', '%%', '%{\n%}', '%!', '%\t', '% '])('recognizes MATLAB comment marker %j', (marker) => {
      expect(getCommentRemover('plot.m')?.(`${marker}\nx = 1; % drop`)).toMatch(/\nx = 1;$/);
    });

    test('leaves SPARQL Update IRIs intact outside config.ru', () => {
      const query = 'INSERT DATA { <urn:x#id> <urn:p> 1 }';
      expect(getCommentRemover('update.ru')?.(query) ?? query).toBe(query);
    });

    test.each(['\u2028', '\u2029'])('limits Rez includes to one line across %j', (separator) => {
      const r = getCommentRemover('plot.r');
      for (const [open, close] of [
        ['<', '>'],
        ['"', '"'],
      ]) {
        const source = `#include ${open}${separator}file${close}\nx <- 1 # drop`;
        expect(r?.(source)).toMatch(/x <- 1$/);
      }
      expect(r?.(`#include <${separator}`.repeat(20_000))).toBe('');
    });

    test.each(['resource', 'data', 'type', 'read'])('preserves Rez %s declarations', (keyword) => {
      const content = `#define ID 42\n${keyword} 'STR ' (ID) { "text" };`;
      expect(getCommentRemover('resource.r')?.(content)).toBe(content);
    });

    test.each([
      ['map.mm', '\n  <map><node LINK="https://example.org"><!-- // keep --></node></map>'],
      ['mercury.m', ':- module demo.\n% keep'],
      ['module.m', ':- module demo.\n% text\n:- pragma foreign_decl("C", "\n#include <stdio.h>\n// keep\n").'],
      ['wolfram.m', '(* note *)\n% + 1'],
      ['inline.m', 'f[x_] := x^2 (* square *)\n% + 1'],
      ['routine.m', '%INIT SET X=1'],
      ['header.r', "#ifndef __VIEW_R__\n#define __VIEW_R__\n#define TYPE 'auvw'\n#endif /* __VIEW_R__ */"],
      [
        'Dockerfile.in',
        '#ifdef NVIDIA\nFROM opengl-nvidia\n#elif MESA\nFROM opengl-mesa\n#else\n#error Unsupported\n#endif',
      ],
      ['Dockerfile.build.local', '#if DEBUG\nRUN setup\n#endif'],
      ['include.r', '#include "Types.r"'],
      ['system.r', '#include <Types.r>'],
      ['script.r', '#!/usr/bin/env rebol\nREBOL [Title: "Demo"]\nprint #issue'],
      ['module.r', 'REBOL []\nprint #issue'],
      ['header.r', 'REBOL\n[Title: "Demo"]\nprint #issue'],
      ['rules.pl', 'local @ bound(X, N) <=> X #=< N.'],
      ['rules.pl', 'local( @ bound(X, N)) <=> X #=< N.'],
      ['math.m', '/*\n% documentation\n*/\nint f() { return 10 % 3; }'],
      ['math.m', '  // documentation\n% text\nint x = 10 % 3;'],
      ['math.m', 'int a = 1; /*\n% text\n*/\nint f(void) { return 10 % 3; }'],
      ['facts.pl', 'hash(#).'],
      ['facts.pl', '/*\nuse this predicate; see below\n*/\np(X) --> [X], { X #> 0 }.'],
      ['facts.pl', 'local(host).\nhash(#).'],
      ['facts.pl', 'my @text;\nhash(#).'],
      ['facts.pl', '%facts about hashes\nhash(#).'],
      ['grammar.pl', 'p(X) --> [X], { X #> 0 }.'],
      ['grammar.pl', 'local(X) --> [X], { X #> 0 }.'],
      ['rules.pl', 'use strict;\np(X) :- hash(#).'],
      ['unknown.pl', 'print "#"; # keep'],
    ])('preserves ambiguous content in %s', (name, content) => {
      expect(getCommentRemover(name)?.(content)).toBe(content);
    });

    test.each([
      ['view.mm', '#import "View.h" // drop', '#import "View.h"'],
      ['view.m', '#include <stdio.h>\nint (*f)(); // drop', '#include <stdio.h>\nint (*f)();'],
      ['prose.r', '# if enabled\n#define the model\nx <- 1 # drop', '\n\nx <- 1'],
      ['ci/Dockerfile.build.local', '# if needed\nFROM alpine\nRUN echo # keep', '\nFROM alpine\nRUN echo # keep'],
      ['model.r', '# define the model\nx <- 1 # drop', '\nx <- 1'],
      ['rows.r', '# include all rows\nx <- 1 # drop', '\nx <- 1'],
      ['macro.r', '#define ID 42\nx <- 1 # drop', '\nx <- 1'],
      ['rebol.r', 'rebol <- 1 # drop', 'rebol <- 1'],
      ['square.m', 'function y = square(x)\n%SQUARE Square the input.\ny = x^2;', 'function y = square(x)\n\ny = x^2;'],
      ['Point.m', 'classdef Point\n%POINT A point.\nend', 'classdef Point\n\nend'],
      ['inputs.m', '% Inputs (*=default)\nx = 1; % drop', '\nx = 1;'],
      ['filter.m', "% select\nf = {'*.csv','CSV files (*.csv)'};", "\nf = {'*.csv','CSV files (*.csv)'};"],
      ['chart.r', 'x <- 1 # drop', 'x <- 1'],
      ['Dockerfile.py', 'ARG \\\n  VERSION=1\nRUN echo # keep', 'ARG \\\n  VERSION=1\nRUN echo # keep'],
      ['plot.M', '  % MATLAB\nx = 1; % drop', '\nx = 1;'],
      ['unknown.m', 'x = 1; % unclear  \n// keep', 'x = 1; % unclear  \n// keep'],
      ['facts.PL', '# keep\nrule(X) :- fact(X).  ', '# keep\nrule(X) :- fact(X).  '],
      ['script.PL', 'my $s = "#"; # :- drop', 'my $s = "#";'],
      ['tool.pl', '#!/usr/bin/env perl\nprint 1; # drop', '#!/usr/bin/env perl\nprint 1;'],
      ['smile.pl', '#!/usr/bin/perl\nprint ":-)"; # drop', '#!/usr/bin/perl\nprint ":-)";'],
      ['sub.pl', 'sub f { 1 } # drop', 'sub f { 1 }'],
      ['list.pl', 'my( $a, $b) = @_; # drop', 'my( $a, $b) = @_;'],
      ['tool.pl', '#!/usr/bin/perl5.36\nprint 1; # drop', '#!/usr/bin/perl5.36\nprint 1;'],
      ['module.pl', '  use strict; # drop', '  use strict;'],
      ['vars.pl', '$x = 1; # drop', '$x = 1;'],
      ['Dockerfile.py', '# drop\n  FROM alpine\nRUN echo # keep', '\n  FROM alpine\nRUN echo # keep'],
      ['Dockerfile.go', '# drop\nFROM golang', '\nFROM golang'],
      ['DOCKERFILE.R', 'FROM scratch\nENV X=a # keep', 'FROM scratch\nENV X=a # keep'],
      ['dockerfile.js', 'const name = "FROM alpine"; // drop', 'const name = "FROM alpine";'],
      ['Dockerfile.py', 'from os import path # drop', 'from os import path'],
      ['Dockerfile.py', 'from  os import path # drop', 'from  os import path'],
      ['Dockerfile.py', 'ARG = "# keep"\nx = 1 # drop', 'ARG = "# keep"\nx = 1'],
      ['Dockerfile.py', 'ARG: str = "# keep"\nx = 1 # drop', 'ARG: str = "# keep"\nx = 1'],
      ['Dockerfile.py', 'ARG : str = "# keep"\nx = 1 # drop', 'ARG : str = "# keep"\nx = 1'],
      ['Dockerfile.py', 'from alpine\nENV X=a # keep', 'from alpine\nENV X=a # keep'],
      ['Dockerfile.go', '# drop\n\nARG V=1\nFROM\tgolang:$V # keep', '\n\nARG V=1\nFROM\tgolang:$V # keep'],
      [
        'dockerfile.js',
        'module.exports = `\nFROM node\n# keep\n`; // drop',
        'module.exports = `\nFROM node\n# keep\n`;',
      ],
    ])('checks the content of %s', (name, content, expected) => {
      expect(getCommentRemover(name)?.(content)).toBe(expected);
    });
  });

  describe('case-insensitive extension matching', () => {
    // Extensions are matched case-insensitively, so files with uppercase or
    // mixed-case extensions still resolve to a comment remover. Without this,
    // removeComments silently skips such files.
    test.each(['.JS', '.Js', '.PY', '.CSS', '.C', '.HTML', '.Vue'])(
      'resolves a comment remover for uppercase extension %s',
      (ext) => {
        expect(getCommentRemover(`test${ext}`)).not.toBeNull();
      },
    );

    test('strips comments from a file with an uppercase extension', () => {
      const removeComments = getCommentRemover('Main.JS');
      const input = 'const a = 1; // inline\n/* block */\nconst b = 2;';
      expect(removeComments?.(input)).toBe('const a = 1;\n\nconst b = 2;');
    });

    test('still returns null for unsupported uppercase extensions', () => {
      expect(getCommentRemover('test.UNSUPPORTED')).toBeNull();
    });
  });

  describe('removeEmptyLines', () => {
    test.each([
      ['', '', ''],
      ['\t \n\r\n\uFEFF', '', ''],
      ['\n  a   \n\n \tb\t\n  ', '  a\n \tb', '  a   \n \tb\t'],
      ['a\r\n\r\nb\r\n', 'a\nb', 'a\r\nb\r'],
      ['a\u2028b\u00A0\n\u3000\nc\t', 'a\u2028b\nc', 'a\u2028b\u00A0\nc\t'],
    ])('drops blank lines in %j with or without trimming line ends', (input, trimmed, preserved) => {
      expect(removeEmptyLines(rtrimLines(input))).toBe(trimmed);
      expect(removeEmptyLines(input)).toBe(preserved);
    });

    test('drops empty lines and whitespace-only lines', () => {
      const input = 'const a = 1;\n\n   \nconst b = 2;\n\nconst c = 3;\n';
      expect(removeEmptyLines(input)).toBe('const a = 1;\nconst b = 2;\nconst c = 3;');
    });

    test('returns content unchanged when no empty lines exist', () => {
      const input = 'line1\nline2\nline3';
      expect(removeEmptyLines(input)).toBe(input);
    });

    test('returns empty string when input is all blank lines', () => {
      expect(removeEmptyLines('\n\n   \n')).toBe('');
    });
  });
});
