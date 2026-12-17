import type { AgentDefinition } from '@anthropic-ai/claude-agent-sdk';
import { TEST_COVERAGE_ANALYZER_PROMPT } from '../prompts/test-coverage-analyzer.prompt.js';
 
export const testCoverageAnalyzerAgent: AgentDefinition = {
  description:
    'Evaluates test coverage for pull request changes, identifies untested functions and edge cases, and recommends concrete unit/integration test cases.',
  prompt: TEST_COVERAGE_ANALYZER_PROMPT,
  model: 'inherit',
  tools: ['Read', 'Glob', 'Grep', 'Skill'],
};
 