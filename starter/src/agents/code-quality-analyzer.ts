import type { AgentDefinition } from '@anthropic-ai/claude-agent-sdk';
import { CODE_QUALITY_ANALYZER_PROMPT } from '../prompts/code-quality-analyzer.prompt.js';
 
export const codeQualityAnalyzerAgent: AgentDefinition = {
  description:
    'Analyzes pull request code changes for security vulnerabilities, performance bottlenecks, and maintainability best practices using ESLint and Claude Skills.',
  prompt: CODE_QUALITY_ANALYZER_PROMPT,
  model: 'inherit',
  tools: ['Read', 'Glob', 'Grep', 'Skill', 'mcp__eslint__lint-files'],
};
 