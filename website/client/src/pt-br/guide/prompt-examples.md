---
title: "Exemplos de Prompts para Code Review do Projeto Inteiro"
description: "Copie prompts de revisão de código que funcionam com uma base de código inteira: revisão geral, alterações não commitadas, segurança, desempenho e arquitetura, além de prompts para documentação e testes."
---

# Exemplos de Prompts para Code Review do Projeto Inteiro

Estes prompts servem para revisar um repositório inteiro com um chat de IA como ChatGPT, Claude ou Gemini. Há também alguns para documentação, dependências e testes. Empacote seu código em um único arquivo, anexe-o a um novo chat e cole um prompt desta página:

```bash
npx repomix@latest
```

O comando gera o `repomix-output.xml`, que contém a estrutura de diretórios e o caminho de cada arquivo seguido do respectivo conteúdo. Se um prompt desta página vier com um comando próprio, use esse comando. Os prompts de revisão pedem um caminho e uma citação do código em cada problema apontado, para que você possa conferir um por um no seu código. Se você nunca anexou um arquivo empacotado, consulte [Envie sua base de código para o ChatGPT, Claude ou Gemini](/pt-br/guide/#give-your-codebase-to-an-ai).

## Revisão de Código

### Revisão Geral do Código

Comece por aqui se você não tem nenhuma preocupação específica. Adicione `--output-show-line-numbers` para que a resposta possa apontar as linhas exatas:

```bash
npx repomix@latest --output-show-line-numbers
```

```text
O arquivo anexado contém meu repositório, empacotado em um único arquivo. Depois de um breve resumo vêm a estrutura de diretórios e o caminho de cada arquivo seguido do respectivo conteúdo.

Revise o código em busca de problemas que fariam diferença no uso real: bugs, erros não tratados, casos extremos, condições de corrida e código que contradiz seus próprios tipos, comentários ou testes.

Comece com duas ou três frases sobre o que o projeto faz e como está organizado.
Depois liste os problemas encontrados, do mais grave ao menos grave. Para cada um, informe:
- Gravidade: alta, média ou baixa
- Caminho do arquivo e número da linha
- O trecho de código em questão, citado exatamente como está
- O que dá errado e qual entrada ou situação provoca isso
- A menor mudança que resolveria o problema

Antes de apontar um problema, verifique o código que chama esse trecho e o código que ele chama. Deixe o problema de fora se outro arquivo já trata o caso.
Ignore formatação, nomes e estilo pessoal.
Se não encontrar nada grave, diga isso em vez de encher a lista.

Termine com uma seção "Não foi possível determinar": tudo o que depende de código, configurações ou comportamento em tempo de execução que não está no arquivo.
```

### Revisão de Alterações Não Commitadas

Use antes de fazer o commit. O modelo vê suas alterações junto com o restante do repositório, então também pode procurar código que você esqueceu de atualizar:

```bash
npx repomix@latest --include-diffs
```

`--include-diffs` adiciona as alterações fora do stage e as que já estão no stage como dois diffs separados. Os commits que você já fez não entram neles, e um arquivo novo só aparece nos diffs depois que você executa `git add` nele.

```text
O arquivo anexado contém meu repositório, empacotado em um único arquivo. A seção <git_diffs> traz minhas alterações não commitadas: <git_diff_work_tree> são as que estão fora do stage e <git_diff_staged> as que estão no stage. O conteúdo dos arquivos mostra o código depois dessas alterações.

Revise apenas essas alterações. Use o restante do repositório para avaliar o efeito delas.

1. Diga em poucas frases o que as alterações fazem.
2. Liste os problemas que elas introduzem, do mais grave ao menos grave. Para cada um, informe a gravidade (alta, média ou baixa), o caminho do arquivo, a linha alterada exatamente como aparece no diff, o que quebra e quando, e uma correção.
3. Liste os trechos que chamam o código alterado, tipos, testes, configurações e documentação que são afetados por essas alterações, mas não foram atualizados. Informe o caminho e cite a linha que ficou desatualizada.

Se notar um problema que já existia antes, coloque-o em uma lista separada.
Se uma alteração parecer correta, não invente um problema nela.

Termine com uma seção "Não foi possível determinar": tudo o que você só conseguiria responder executando o código ou vendo algo que está fora do arquivo.
```

Para revisar uma branch ou alguns arquivos em vez das alterações não commitadas, consulte [Empacotar Apenas Suas Alterações](/pt-br/guide/usage#empacotar-apenas-suas-alteracoes).

### Revisão de Segurança

Empacote o código completo, sem `--compress`, porque o modelo precisa seguir os dados por dentro das funções. Se o repositório for grande, revise uma área por vez e mantenha a árvore de diretórios completa como contexto:

```bash
npx repomix@latest --include "src/auth/**,src/api/**" --include-full-directory-structure
```

`src/auth` e `src/api` são apenas exemplos. Troque-os pelos caminhos do seu próprio repositório.

```text
O arquivo anexado contém código do meu repositório, empacotado em um único arquivo. Faça uma revisão de segurança dele.

Primeiro, liste os pontos por onde entram dados não confiáveis: requisições HTTP, argumentos de linha de comando, arquivos enviados por upload, variáveis de ambiente, mensagens de outros serviços. Informe o caminho do arquivo de cada um.
Depois siga esses dados até onde são usados e procure:
- injeção em SQL, comandos de shell, HTML, caminhos de arquivo ou URLs
- verificações de autenticação e permissão ausentes ou inconsistentes
- segredos no código, nos logs ou em mensagens de erro
- desserialização insegura, criptografia fraca e configurações padrão inseguras

Para cada problema, informe:
- Gravidade: alta, média ou baixa, e do que um atacante precisa para explorá-lo
- O percurso da entrada até o uso, com o caminho do arquivo e o código citado em cada etapa
- Uma correção

Separe os problemas confirmados das suspeitas. Se parte do percurso não estiver no arquivo, trate o problema como suspeita e diga o que está faltando.
Não aponte de memória vulnerabilidades conhecidas em dependências.

Termine com uma seção "Não foi possível determinar", incluindo qualquer arquivo de que você precisou e cujo conteúdo não está aqui.
```

O Repomix deixa de fora o conteúdo dos arquivos em que [detecta segredos](/pt-br/guide/security), então um resultado limpo não significa que seu repositório não contenha nenhum.

### Revisão de Desempenho

Um modelo não consegue medir nada lendo código. Use este prompt para decidir quais trechos analisar com o profiler. Testes e documentação raramente são necessários aqui:

```bash
npx repomix@latest --ignore "**/*.test.*,docs/**"
```

```text
O arquivo anexado contém meu repositório, empacotado em um único arquivo. Encontre código que provavelmente ficará lento ou usará memória demais à medida que os dados crescerem.

Procure trabalho repetido dentro de loops, consultas ou requisições enviadas uma a uma, arquivos ou tabelas inteiros carregados na memória, chamadas bloqueantes em hot paths e caches que nunca diminuem.

Para cada problema, informe:
- Impacto provável: alto, médio ou baixo, e como o custo cresce com a entrada
- Caminho do arquivo e o código, citado exatamente como está
- Como se chega a esse código a partir do ponto de entrada
- Uma mudança e quanta complexidade ela acrescenta
- O que medir para confirmar o problema antes de mudar qualquer coisa

Não informe tempos nem ganhos de velocidade, porque você não executou o código.
Ignore micro-otimizações.

Termine com uma seção "Não foi possível determinar": por exemplo, volumes de dados, tráfego ou índices de banco de dados que não estão no arquivo.
```

### Revisão de Arquitetura

Aqui a estrutura importa mais do que o corpo das funções. [`--compress`](/pt-br/guide/code-compress) mantém principalmente imports, assinaturas e tipos, e pode reduzir os tokens em até 70%. `--include-logs` adiciona os últimos 50 commits com os arquivos que cada um alterou:

```bash
npx repomix@latest --compress --include-logs
```

```text
O arquivo anexado contém a estrutura do meu repositório. O corpo da maioria das funções foi removido. A seção <git_logs> lista os commits recentes e os arquivos que cada um alterou.

1. Descreva os módulos principais, a responsabilidade de cada um e quais dependem de quais. Baseie-se na estrutura de diretórios e nos imports.
2. Encontre problemas estruturais: dependências circulares, módulos com várias responsabilidades sem relação entre si, camadas que são contornadas e o mesmo conceito definido em mais de um lugar.
3. Use os commits para encontrar arquivos de módulos diferentes que costumam mudar juntos.

Para cada problema, informe a gravidade (alta, média ou baixa), os caminhos dos arquivos e quais alterações o problema dificulta. Cite os imports ou as assinaturas que o evidenciam. No caso de arquivos que mudam juntos, indique os commits em vez disso.
Sugira para cada um o menor passo útil, não uma reescrita. Diga também o que funciona bem e deve continuar como está.

Não julgue a lógica interna das funções, porque a maior parte dela foi removida.
Termine com uma seção "Não foi possível determinar" que indique os arquivos que devo enviar por completo.
```

## Geração de Documentação

### Documentação de API

```text
O arquivo anexado contém meu repositório, empacotado em um único arquivo. Escreva a documentação de referência da API pública dele: endpoints HTTP, funções exportadas ou comandos de CLI, conforme o caso.

Para cada item, informe o caminho do arquivo em que ele é definido, seus parâmetros e tipos, o que retorna, os erros que pode gerar e um exemplo curto. Tire os exemplos dos testes quando houver.

Documente apenas o que o código mostra. Se algum comportamento não estiver claro, escreva "Não está claro" e cite o código em vez de adivinhar.
Se a documentação existente contradisser o código, liste as diferenças no final.
```

### Guia do Desenvolvedor

```text
O arquivo anexado contém meu repositório, empacotado em um único arquivo. Escreva um guia para uma pessoa desenvolvedora que entra no projeto hoje.

Inclua:
1. A configuração do ambiente e os comandos de build, teste e execução do projeto, tirados dos scripts, da configuração e dos arquivos de CI
2. Para que servem os diretórios principais
3. Como uma requisição ou um comando típico percorre o código, passo a passo, com os caminhos dos arquivos
4. As convenções que o código segue, cada uma com um arquivo de exemplo
5. Onde fazer três tipos comuns de alteração

Informe o arquivo de origem de cada comando. Não invente etapas. Liste o que falta no repositório como perguntas para a equipe.
```

## Análise e Melhoria

### Análise de Dependências

O arquivo empacotado não mostra quais versões são as atuais nem quais alertas de segurança se aplicam. Para isso, use `npm outdated` e `npm audit`, ou o equivalente na sua linguagem. O que o modelo consegue ver é como seu código usa cada dependência:

```bash
npx repomix@latest --include "**/package.json,**/src/**"
```

Este comando serve para um projeto Node.js com o código em `src`. Em outros projetos, adapte os padrões aos seus arquivos de manifesto e pastas de código-fonte.

```text
O arquivo anexado contém meus manifestos de pacotes e o código-fonte. Compare as dependências declaradas com o uso que o código faz delas.

Liste:
- dependências declaradas, mas nunca importadas nos arquivos que você consegue ver
- pacotes importados, mas não declarados
- pacotes que fazem o mesmo trabalho que outro
- pacotes usados em apenas um ou dois lugares, que poderiam ser substituídos por poucas linhas de código

Informe o caminho do manifesto e cite a declaração, ou os imports com os caminhos dos arquivos. Um pacote também pode ser usado por um script, um arquivo de configuração ou um plugin, então marque "nunca importado" como algo a verificar, não como algo que pode ser removido com segurança.
Não diga se uma versão está desatualizada ou vulnerável.
```

### Testes que Faltam {#cobertura-de-testes}

Ler o código não dá um percentual de cobertura. Para isso, use uma ferramenta de cobertura. Use este prompt para encontrar comportamentos que nenhum teste verifica:

```text
O arquivo anexado contém meu repositório, incluindo os testes. Encontre comportamentos importantes que nenhum teste verifica.

1. Relacione cada arquivo de teste aos arquivos-fonte que ele cobre.
2. Liste os comportamentos não testados, começando pelo que causaria mais estrago se quebrasse: tratamento de erros, verificações de permissão, alterações de dados e casos extremos. Para cada um, informe o caminho do arquivo-fonte e cite a ramificação do código ou a função.
3. Aponte testes que continuariam passando mesmo com o código errado, por exemplo porque verificam apenas um mock. Cite a asserção.
4. Escreva até três dos testes que faltam e que trariam mais valor, usando o framework de testes e o estilo já adotados no repositório.

Não estime um percentual de cobertura.
```

## Dicas para Obter Melhores Resultados

- **Diga o que preocupa você.** Adicione uma linha como "Estamos prestes a abrir esta API ao público" ou "A parte de pagamentos foi reescrita no mês passado". É mais fácil colocar em prática uma revisão com um objetivo específico do que uma que tenta cobrir tudo.
- **Confira as citações.** Procure a linha citada no seu código ou no diff. Se ela não estiver lá, descarte o problema apontado.
- **Peça um tipo de revisão por chat.** Inicie um novo chat para a próxima.
- **Reutilize seu prompt.** Salve-o em um arquivo e adicione-o à saída com `--instruction-file-path`. Consulte [Instruções Personalizadas](/pt-br/guide/custom-instructions).
- **Se o arquivo for grande demais**, empacote apenas as pastas que você quer revisar. [O arquivo gerado está grande demais](/pt-br/guide/faq#o-arquivo-gerado-esta-grande-demais-o-que-fazer) lista as outras opções.

## Notas Específicas do Modelo

Os prompts desta página são os mesmos para todos os modelos. Os pontos abaixo vêm da documentação de cada fornecedor:

### Claude

A Anthropic recomenda colocar documentos longos antes da pergunta e pedir ao Claude que cite as partes relevantes antes de começar a tarefa. Consulte [Long context prompting](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#long-context-prompting).

### ChatGPT

O ChatGPT aceita arquivos `.xml`, então você pode anexar a saída padrão do jeito que está. Consulte [Uploading files to ChatGPT](https://help.openai.com/en/articles/8555545-file-uploads-faq).

### Gemini

O Google também recomenda fornecer primeiro todo o contexto e deixar as instruções ou a pergunta para o final. Consulte [Prompt design strategies](https://aistudio.google.com/docs/prompting-strategies).

## Recursos relacionados

- [Formatos de Saída](/pt-br/guide/output) - Detalhes sobre cada formato de saída
- [Instruções Personalizadas](/pt-br/guide/custom-instructions) - Adicionar contexto e diretrizes à saída
- [Casos de Uso](/pt-br/guide/use-cases) - Exemplos reais de fluxos de trabalho assistidos por IA
- [Compressão de Código](/pt-br/guide/code-compress) - Reduzir a contagem de tokens para grandes bases de código
- [FAQ e solução de problemas](/pt-br/guide/faq) - Respostas a perguntas frequentes sobre configuração, privacidade e uso de tokens
