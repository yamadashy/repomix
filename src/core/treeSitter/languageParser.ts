import * as path from 'node:path';
import { Parser, Query } from 'web-tree-sitter';

import { RepomixError } from '../../shared/errorHandle.js';
import { logger } from '../../shared/logger.js';
import { getLanguageConfigByExtension, getLanguageConfigByName, type SupportedLang } from './languageConfig.js';
import { loadLanguage } from './loadLanguage.js';
import type { ParseStrategy } from './parseStrategies/BaseParseStrategy.js';

const hasFlowPragma = (source: string): boolean => {
  if (!source.includes('@flow')) return false;
  // Only inspect comments before the first statement, allowing a shebang and license header.
  const comments = /\s*(\/\/[^\r\n\u2028\u2029]*|\/\*[\s\S]*?\*\/)/gy;
  comments.lastIndex = source.match(/^\uFEFF?#![^\r\n]*/)?.[0].length ?? 0;
  for (const [, comment] of source.matchAll(comments)) {
    const pragma = /^(?:\/\/|\/\*)?[\t *]*(?:@[\w-]+[ \t]+)*?@(flow|noflow)(?=\s|\*\/|$)/m.exec(comment);
    if (pragma) return pragma[1] === 'flow';
  }
  return false;
};

// Shared C headers can contain C++ wrappers. Prefer C unless a declaration
// outside comments and literals clearly identifies a C++ header.
const isCppHeader = (source: string): boolean => {
  // Consume unterminated comments and literals to avoid rescanning each potential opener.
  const code = source
    .replace(/\\\r?\n/g, '')
    .replace(/\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?/g, ' ');
  // A version comparison alone is common in C++ headers.
  if (/^[ \t]*#\s*if(?:n?def\s+|\b[(! \t]*(?:defined\b[ (\t]*)?)__cplusplus[ )\t]*(?:$|&&\s*!?defined\b)/m.test(code)) {
    return false;
  }

  return (
    /^[ \t]*namespace(?:\s+[\w:]+)?\s*\{/m.test(code) ||
    /^[ \t]*class\s+(?:\w+\s+)?\w+\s*\{/m.test(code) ||
    // Require a body after the base list. Stop at another single colon, but allow qualified bases.
    /^[ \t]*(?:class|struct)\s+(?:\w+\s+)?\w+(?:\s+final)?\s*:(?!:)(?:[^:;{}]|::)*\{/m.test(code) ||
    /^[ \t]*template\s*<(?:\s*(?:(?:class|typename)\b|template\s*<)|[^;{}<>]*>)/m.test(code) ||
    /^[ \t]*using\s+\w+\s*=/m.test(code)
  );
};

interface LanguageResources {
  lang: SupportedLang;
  parser: Parser;
  query: Query;
  strategy: ParseStrategy;
}

export class LanguageParser {
  private loadedResources: Map<SupportedLang, LanguageResources> = new Map();
  private initialized = false;

  private getFileExtension(filePath: string): string {
    return path.extname(filePath).toLowerCase().slice(1);
  }

  private async prepareLang(name: SupportedLang): Promise<LanguageResources> {
    try {
      const config = getLanguageConfigByName(name);
      if (!config) {
        throw new RepomixError(`Language configuration not found for: ${name}`);
      }

      const lang = await loadLanguage(name === 'flow' ? 'tsx' : name);
      const parser = new Parser();
      parser.setLanguage(lang);
      const query = new Query(lang, config.query);
      // Create strategy instance lazily when first needed
      // NOTE: Strategy instances are cached per language in this.loadedResources
      // and shared across all files of the same language. This is safe because
      // all current strategies are stateless and only use the parameters passed
      // to their parseCapture method.
      const strategy = config.createStrategy();

      const resources: LanguageResources = {
        lang: name,
        parser,
        query,
        strategy,
      };

      this.loadedResources.set(name, resources);
      return resources;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new RepomixError(`Failed to prepare language ${name}: ${message}`);
    }
  }

  private async getResources(name: SupportedLang): Promise<LanguageResources> {
    if (!this.initialized) {
      throw new RepomixError('LanguageParser is not initialized. Call init() first.');
    }

    const resources = this.loadedResources.get(name);
    if (!resources) {
      return this.prepareLang(name);
    }
    return resources;
  }

  public async getParserForLang(name: SupportedLang): Promise<Parser> {
    const resources = await this.getResources(name);
    return resources.parser;
  }

  public async getQueryForLang(name: SupportedLang): Promise<Query> {
    const resources = await this.getResources(name);
    return resources.query;
  }

  public async getStrategyForLang(name: SupportedLang): Promise<ParseStrategy> {
    const resources = await this.getResources(name);
    return resources.strategy;
  }

  public guessTheLang(filePath: string, fileContent = '', originalContent = fileContent): SupportedLang | undefined {
    const ext = this.getFileExtension(filePath);
    if (/^(?:[cm]?js|jsx)$/.test(ext) && hasFlowPragma(originalContent)) return 'flow';
    if (ext === 'h' && isCppHeader(fileContent)) {
      return 'cpp';
    }
    const config = getLanguageConfigByExtension(ext);
    if (!config) {
      logger.debug(`No language configuration found for extension: ${ext}`);
    }
    return config?.name;
  }

  public async init(): Promise<void> {
    if (this.initialized) {
      return;
    }

    try {
      await Parser.init();
      this.initialized = true;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new RepomixError(`Failed to initialize parser: ${message}`);
    }
  }

  public async dispose(): Promise<void> {
    for (const resources of this.loadedResources.values()) {
      resources.parser.delete();
      logger.debug(`Deleted parser for language: ${resources.lang}`);
    }
    this.loadedResources.clear();
    this.initialized = false;
  }
}
