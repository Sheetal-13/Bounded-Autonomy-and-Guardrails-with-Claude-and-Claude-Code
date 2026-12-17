import { query } from '@anthropic-ai/claude-agent-sdk';
import { zodToJsonSchema } from 'zod-to-json-schema';
import { mcpServersConfig } from './config/mcp.config.js';
import {
  codeQualityAnalyzerAgent,
  testCoverageAnalyzerAgent,
  refactoringSuggesterAgent,
} from './agents/index.js';
import { ORCHESTRATOR_PROMPT } from './prompts/index.js';
import { ReviewReportSchema, type ReviewReport } from './types/index.js';
 
export interface OrchestratorOptions {
  model?: string;
  maxTurns?: number;
  projectRoot?: string;
}
 
export class CodeReviewOrchestrator {
  private model: string;
  private maxTurns: number;
  private projectRoot: string;

  constructor(options: OrchestratorOptions = {}) {
    this.model =
      options.model ||
      process.env.ANTHROPIC_MODEL ||
      'claude-haiku-4-5-20251001';
    this.maxTurns = options.maxTurns ?? 25;
    this.projectRoot = options.projectRoot || process.cwd();
  }
 
  async reviewPullRequest(
    owner: string,
    repo: string,
    prNumber: number
  ): Promise<ReviewReport> {
    const mcpServers = mcpServersConfig;
 
    // Convert Zod schema to JSON Schema compatible with Claude Agent SDK structured outputs
    const jsonSchema = zodToJsonSchema(ReviewReportSchema, {
      $refStrategy: 'none',
    });
 
    const userPrompt = `Perform a comprehensive automated code review for Pull Request #${prNumber} in repository "${owner}/${repo}".
 
1. Fetch PR #${prNumber} metadata and changed files from "${owner}/${repo}" using the GitHub MCP tools.
2. Explicitly invoke all three specialized subagents (\`code-quality-analyzer\`, \`test-coverage-analyzer\`, and \`refactoring-suggester\`) using the \`Task\` tool to review the changes.
3. Aggregate all findings, scores, and actionable recommendations into the final structured ReviewReport.`;
 
    let structuredOutput: unknown = null;
 
    for await (const message of query({
      prompt: userPrompt,
      options: {
        systemPrompt: ORCHESTRATOR_PROMPT,
        model: this.model,
        cwd: this.projectRoot,
        maxTurns: this.maxTurns,
        permissionMode: 'bypassPermissions',
        mcpServers,
        agents: {
          'code-quality-analyzer': codeQualityAnalyzerAgent,
          'test-coverage-analyzer': testCoverageAnalyzerAgent,
          'refactoring-suggester': refactoringSuggesterAgent,
        },
        allowedTools: [
          'Task',
          'Read',
          'Glob',
          'Grep',
          'Skill',
          'mcp__github__*',
          'mcp__eslint__*',
        ],
        outputFormat: {
          type: 'json_schema',
          schema: jsonSchema as Record<string, unknown>,
        },
        stderr: (data: string) => { 
          console.error('[claude-cli stderr]:', data);
        },
      },
    })) {
      if (message.type === 'result') {
        console.log('[SDK result message]:', JSON.stringify(message, null, 2));
        if (message.subtype === 'success') {
          structuredOutput = message.structured_output ??
          ('result' in message ? message.result : undefined);
        } else {
          const errors =
            'errors' in message && Array.isArray(message.errors)
              ? message.errors.join('; ')
              : message.subtype;
          throw new Error(`Orchestrator execution failed: ${errors}`);
        }
      }
    }
 
    if (!structuredOutput) {
      throw new Error(
        `No structured output returned for ${owner}/${repo} PR #${prNumber}`
      );
    }
 
    const parsed = ReviewReportSchema.safeParse(structuredOutput);
    if (!parsed.success) {
      throw new Error(
        `ReviewReport validation failed: ${parsed.error.message}`
      );
    }
 
    return parsed.data;
  }
}
 

export class Orchestrator extends CodeReviewOrchestrator {}