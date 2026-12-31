---
title: "Scripts e CI"
description: "Execute o Repomix em scripts de shell, hooks do Git e jobs de CI: stdout e stderr, código de saída, saída JSON com jq, versão fixa, GitLab CI e limites de tokens."
---

# Scripts e CI

Este comando roda sem perguntar nada, mostra apenas os erros e usa sempre a mesma versão do Repomix:

```bash
npx --yes repomix@1.20.0 --quiet -o repomix-output.xml
```

Ele termina com o código 0 quando o arquivo é gravado e com 1 quando algo dá errado, então um script ou job de CI pode parar ali. No GitHub, use a [página do GitHub Actions](/pt-br/guide/github-actions).

Para encurtar, os outros exemplos desta página trazem apenas `repomix`. Em um script, use a forma completa com `npx` ou [instale uma versão fixa](#fixar-a-versao).

## O que vai para stdout e stderr

| Comando | stdout | stderr | Arquivo de saída |
|---------|--------|--------|------------------|
| `repomix` | Progresso e resumo | Erros | Gravado |
| `repomix --quiet` | Nada | Erros | Gravado |
| `repomix --stdout` ou `repomix -o -` | A saída empacotada | Erros | Não gravado |

Com `--stdout`, você pode enviar a saída direto para outro comando, porque não há linhas de log misturadas:

```bash
repomix --stdout | gzip > /tmp/repo.xml.gz
```

Se o empacotamento falhar, nenhuma saída empacotada é escrita em stdout e a mensagem vai para stderr. Normalmente, o shell informa apenas o código do último comando de um pipe, então é fácil não perceber a falha. No Bash, ative o `pipefail`:

```bash
set -o pipefail
repomix --stdout | gzip > /tmp/repo.xml.gz
```

Ao redirecionar com `>`, grave fora do repositório ou use um nome que comece com `repomix-output.`, que o Repomix ignora por padrão. O shell cria o arquivo antes de o Repomix iniciar, então, com outro nome, ele pode acabar no pacote como um arquivo vazio.

Para escolher os arquivos no seu script, passe os caminhos com [`--stdin`](/pt-br/guide/usage#entrada-de-lista-de-arquivos-stdin). Dá para combinar com `--stdout`:

```bash
git -c core.quotePath=false ls-files "*.ts" | repomix --stdin --stdout > /tmp/typescript.xml
```

Os arquivos que correspondem a `include` no seu arquivo de configuração são adicionados à lista.

## Código de saída

| Resultado | Código | Saída |
|-----------|--------|-------|
| Empacotado | 0 | Gravada |
| Falha, por exemplo por causa de um diretório inexistente, uma opção desconhecida ou um arquivo de configuração com erro | 1 | Não gravada |
| Acima de `--token-budget` | 1 | Gravada no arquivo. Com `--stdout`, o final pode faltar |
| Nenhum arquivo correspondeu | 0 | Gravada, sem nenhum arquivo |

O comando retorna 1 tanto quando o empacotamento falha quanto quando o limite é excedido. A mensagem em stderr indica qual foi o caso. Se você precisa da saída mesmo quando ela passa do limite, grave-a em um arquivo com `-o`.

Com `--stdin`, caminhos que não existem são ignorados sem erro. Uma lista vazia é um erro.

## Ler a saída JSON com jq

Uma saída sem arquivos conta como sucesso. Para parar quando nada foi empacotado, verifique a saída JSON com o [jq](https://jqlang.org/):

```bash
repomix --quiet --style json -o repomix-output.json &&
  jq -e '.files | length > 0' repomix-output.json > /dev/null || exit 1
```

`jq -e` termina com o código 1 quando o resultado é `false`. A verificação lê um único arquivo, então não defina `output.splitOutput` no arquivo de configuração.

Para passar os arquivos um a um para outro programa, transforme-os em um objeto JSON por linha:

```bash
set -o pipefail
repomix --stdout --style json |
  jq -c '.files | to_entries[] | {path: .key, content: .value}'
```

```json
{"path":"docs/a.md","content":"Doc"}
{"path":"src/util.ts","content":"export const hi = \"hi\";"}
```

Em [Formatos de saída](/pt-br/guide/output#formato-json) você encontra os campos do JSON e mais comandos `jq`.

## Fixar a versão

Uma nova versão pode mudar a saída, então informe a versão que você testou:

- **npx**: `npx --yes repomix@1.20.0`
- **Projeto Node.js**: `npm install --save-dev --save-exact repomix@1.20.0` e depois `npx repomix`
- **Docker**: `ghcr.io/yamadashy/repomix:1.20.0`, como mostrado em [Instalação](/pt-br/guide/installation#instalacao-via-docker), mas sem `-it`, que precisa de um terminal

## Evitar prompts interativos

Em um terminal, o `npx` [pergunta antes de baixar um pacote](https://docs.npmjs.com/cli/v11/commands/npx). `--yes` pula a pergunta.

Ao empacotar um diretório, o Repomix não pergunta nada, com estas exceções:

- `--init` sempre faz perguntas. Execute-o uma vez no seu computador e faça commit do arquivo de configuração.
- `--skill-generate` pergunta onde salvar a skill. [Defina `--skill-output`](/pt-br/guide/agent-skills-generation#uso-nao-interativo). Se o diretório já existir, o comando falha, a menos que você adicione `--force`, que primeiro apaga o diretório.
- `--remote-trust-config` pode pedir que você confirme a configuração. Veja [quando o prompt é ignorado](/pt-br/guide/security#quando-o-prompt-e-ignorado).
- Se ainda houver arquivos do Repopack, o antigo nome do Repomix, ele pergunta se deve migrá-los. Faça isso uma vez em um terminal.

## GitLab CI

Este job empacota o repositório e guarda o resultado como um artefato que expira em uma semana. Adicione-o ao `.gitlab-ci.yml`:

```yaml
pack-repository:
  image: node:24
  script:
    - npx --yes repomix@1.20.0 --style xml -o repomix-output.xml
  artifacts:
    paths:
      - repomix-output*.xml
    expire_in: 1 week
```

O comando não usa `--quiet` para que o resumo fique no log do job. Ele informa o formato e o arquivo porque um arquivo de configuração no repositório também é aplicado e pode definir outros valores.

O Repomix deixa de fora os arquivos em que a [verificação de segurança](/pt-br/guide/security) encontra um segredo, mas revise a saída antes de compartilhar o artefato.

Por padrão, o GitLab mantém os artefatos do pipeline mais recente de cada branch mesmo depois que expiram. A página [Job artifacts](https://docs.gitlab.com/ci/jobs/job_artifacts/) da documentação do GitLab explica isso e as outras configurações.

## Falhar quando a saída for grande demais

Com `--token-budget`, o comando falha quando a saída tem mais tokens do que você permite. Para verificar o tamanho sem guardar um arquivo, descarte stdout:

```bash
npx --yes repomix@1.20.0 --stdout --token-budget 100000 > /dev/null
```

Isso funciona em qualquer job de CI que use um shell Unix. Como última linha de um hook `pre-push` do Git, o comando impede o push. Para essa verificação, não defina `output.splitOutput` no arquivo de configuração, porque `--stdout` não pode ser combinado com a saída dividida.

Para verificar o tamanho no job do GitLab acima, adicione a opção ali. Por padrão, o GitLab só envia artefatos de jobs bem-sucedidos, então defina também `when: always` se quiser ver a saída que ficou grande demais:

```yaml
pack-repository:
  image: node:24
  script:
    - npx --yes repomix@1.20.0 --style xml -o repomix-output.xml --token-budget 100000
  artifacts:
    when: always
    paths:
      - repomix-output*.xml
    expire_in: 1 week
```

Os tokens são contados com `o200k_base`, a menos que você [escolha outra codificação](/pt-br/guide/command-line-options#opcoes-de-contagem-de-tokens). Para reduzir a saída, consulte as [perguntas frequentes](/pt-br/guide/faq#reduzindo-tokens).

## Recursos relacionados

- [Opções de linha de comando](/pt-br/guide/command-line-options) - Todas as opções em um só lugar
- [Configuração](/pt-br/guide/configuration) - Guarde as opções em um arquivo compartilhado entre o seu computador e a CI
- [GitHub Actions](/pt-br/guide/github-actions) - A action do Repomix para o GitHub
