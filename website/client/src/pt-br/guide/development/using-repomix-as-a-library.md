---
title: "Usando Repomix como Biblioteca"
description: "Use o Repomix como biblioteca Node.js para empacotar diretórios locais ou repositórios remotos, acessar APIs principais e integrar saídas de código prontas para IA em aplicações."
---

# Usando Repomix como Biblioteca

Além de usar o Repomix como ferramenta CLI, você pode integrar suas funcionalidades diretamente em suas aplicações Node.js.

## Instalação

Instale o Repomix como dependência em seu projeto:

```bash
npm install repomix
```

## Uso Básico

Passe para `runCli` um array com os diretórios que você quer empacotar, o diretório de trabalho e as opções desejadas.

```typescript
import { runCli, type CliOptions } from 'repomix';

// Processar o diretório atual com opções personalizadas
async function packProject() {
  const options: CliOptions = {
    output: 'output.xml',
    style: 'xml',
    compress: true,
    quiet: true
  };

  const result = await runCli(['.'], process.cwd(), options);
  return result?.packResult;
}
```

O exemplo usa `?.` porque `runCli` não retorna nenhum valor com opções como `version: true`.

O `result.packResult` contém informações sobre os arquivos processados, incluindo:
- `totalFiles`: Número de arquivos processados
- `totalCharacters`: Contagem total de caracteres
- `totalTokens`: Contagem total de tokens (útil para limites de contexto de LLM)
- `fileCharCounts`: Contagem de caracteres por arquivo
- `fileTokenCounts`: Contagem de tokens por arquivo

Para diretórios locais, `runCli` também carrega um arquivo de configuração, como a CLI: por padrão, o do diretório de trabalho ou, se não houver, o global. Consulte [Configuração](/pt-br/guide/configuration) para saber como o arquivo se combina com as opções que você passa.

## Processamento de Repositórios Remotos

Para baixar e empacotar um repositório remoto, informe a URL do repositório na opção `remote`.

```typescript
import { runCli, type CliOptions } from 'repomix';

// Baixar e processar um repositório do GitHub
async function processRemoteRepo(repoUrl: string) {
  const options: CliOptions = {
    remote: repoUrl,
    output: 'output.xml',
    compress: true
  };

  return await runCli(['.'], process.cwd(), options);
}
```

> [!NOTE]
> Por questões de segurança, os arquivos de configuração de repositórios remotos não são carregados por padrão. Para confiar na configuração de um repositório remoto, adicione `remoteTrustConfig: true` nas opções, ou defina a variável de ambiente `REPOMIX_REMOTE_TRUST_CONFIG=true`.

## Usando Componentes Principais

Para maior controle, você pode usar as APIs de baixo nível do Repomix diretamente:

```typescript
import { mergeConfigs, searchFiles, collectFiles, processFiles, TokenCounter } from 'repomix';

async function analyzeFiles(directory: string) {
  // Encontrar e coletar arquivos
  const config = mergeConfigs(directory, {}, {});
  const { filePaths } = await searchFiles(directory, config);
  const { rawFiles } = await collectFiles(filePaths, directory, config);
  const processedFiles = await processFiles(rawFiles, config, () => {});

  // Contar tokens
  const tokenCounter = new TokenCounter('o200k_base');
  await tokenCounter.init();

  // Retornar resultados da análise
  return processedFiles.map(file => ({
    path: file.path,
    tokens: tokenCounter.countTokens(file.content)
  }));
}
```

## Bundling

Ao fazer bundle do repomix com ferramentas como Rolldown ou esbuild, algumas dependências devem permanecer externas e arquivos WASM precisam ser copiados:

**Dependências externas (não podem ser bundled):**
- `tinypool` - Cria threads de worker usando caminhos de arquivo

**Arquivos WASM a copiar:**
- `web-tree-sitter.wasm` → Mesmo diretório do JS bundled (necessário para o recurso de compressão de código)
- Arquivos de linguagem Tree-sitter → Diretório especificado pela variável de ambiente `REPOMIX_WASM_DIR`

Para um exemplo funcional, consulte [website/server/scripts/bundle.mjs](https://github.com/yamadashy/repomix/blob/main/website/server/scripts/bundle.mjs).

## Exemplo do Mundo Real

O site do Repomix ([repomix.com](https://repomix.com)) usa o Repomix como biblioteca para processar repositórios remotos. Você pode ver a implementação em [website/server/src/domains/pack/remoteRepo.ts](https://github.com/yamadashy/repomix/blob/main/website/server/src/domains/pack/remoteRepo.ts). 
