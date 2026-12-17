import type { AgentDefinition } from '@anthropic-ai/claude-agent-sdk';
import { REFACTORING_SUGGESTER_PROMPT } from '../prompts/refactoring-suggester.prompt.js';
 
export const refactoringSuggesterAgent: AgentDefinition = {
  description:
    'Identifies refactoring opportunities, design pattern improvements, modern TypeScript/JavaScript idioms, extract-method candidates, and dead code.',
  prompt: REFACTORING_SUGGESTER_PROMPT,
  model: 'inherit',
  tools: ['Read', 'Glob', 'Grep', 'Skill'],
};
 