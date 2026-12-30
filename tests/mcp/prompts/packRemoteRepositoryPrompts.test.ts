import { beforeEach, describe, expect, it } from 'vitest';
import type { z } from 'zod';
import { registerPackRemoteRepositoryPrompt } from '../../../src/mcp/prompts/packRemoteRepositoryPrompts.js';
import { registerPackRemoteRepositoryTool } from '../../../src/mcp/tools/packRemoteRepositoryTool.js';
import { createMcpServerDouble, type McpServerDouble } from '../../testing/mcpServerDoubles.js';

describe('packRemoteRepositoryPrompts', () => {
  let mockMcpServer: McpServerDouble;

  type PromptHandlerType = (args: {
    repository: string;
    includePatterns?: string;
    ignorePatterns?: string;
  }) => Promise<{ messages: Array<{ role: string; content: { type: string; text: string } }> }>;

  let promptHandler: PromptHandlerType;

  beforeEach(() => {
    mockMcpServer = createMcpServerDouble();
    registerPackRemoteRepositoryPrompt(mockMcpServer.server);

    promptHandler = mockMcpServer.promptHandler<PromptHandlerType>();
  });

  it('should register the prompt with correct parameters', () => {
    expect(mockMcpServer.registerPrompt).toHaveBeenCalledWith(
      'pack_remote_repository',
      expect.objectContaining({
        description: expect.any(String),
        argsSchema: expect.objectContaining({
          shape: expect.objectContaining({
            repository: expect.any(Object),
            includePatterns: expect.any(Object),
            ignorePatterns: expect.any(Object),
          }),
        }),
      }),
      expect.any(Function),
    );
  });

  it('should generate a prompt with repository only', async () => {
    const result = await promptHandler({ repository: 'user/repo' });

    expect(result).toHaveProperty('messages');
    expect(result.messages).toHaveLength(1);
    expect(result.messages[0].role).toBe('user');
    expect(result.messages[0].content.type).toBe('text');
    expect(result.messages[0].content.text).toContain('Please analyze the GitHub repository at user/repo');
    expect(result.messages[0].content.text).toContain('- remote: "user/repo"');
    expect(result.messages[0].content.text).not.toContain('- includePatterns:');
    expect(result.messages[0].content.text).not.toContain('- ignorePatterns:');
  });

  it('should include includePatterns when provided', async () => {
    const result = await promptHandler({
      repository: 'user/repo',
      includePatterns: 'src/**,lib/**',
    });

    expect(result.messages[0].content.text).toContain('- includePatterns: "src/**,lib/**"');
    expect(result.messages[0].content.text).not.toContain('- ignorePatterns:');
  });

  it('should include ignorePatterns when provided', async () => {
    const result = await promptHandler({
      repository: 'user/repo',
      ignorePatterns: '**/*.test.js,**/*.spec.js',
    });

    expect(result.messages[0].content.text).toContain('- ignorePatterns: "**/*.test.js,**/*.spec.js"');
    expect(result.messages[0].content.text).not.toContain('- includePatterns:');
  });

  it('should list only parameters accepted by the registered tool when both patterns are provided', async () => {
    registerPackRemoteRepositoryTool(mockMcpServer.server);
    const { inputSchema } = mockMcpServer.registerTool.mock.calls[0][1] as { inputSchema: z.ZodObject };
    const result = await promptHandler({
      repository: 'user/repo',
      includePatterns: 'src/**,lib/**',
      ignorePatterns: '**/*.test.js,**/*.spec.js',
    });

    const text = result.messages[0].content.text;
    expect(text).toContain('- includePatterns: "src/**,lib/**"');
    expect(text).toContain('- ignorePatterns: "**/*.test.js,**/*.spec.js"');
    const parameters = Array.from(text.matchAll(/^- ([^:]+):/gm), ([, name]) => name);
    expect(parameters).toHaveLength(3);
    for (const name of parameters) {
      expect(Object.keys(inputSchema.shape)).toContain(name);
    }
  });
});
