import { z } from 'zod';
import { zodToJsonSchema } from 'zod-to-json-schema';
 
/**
* Structured output schemas for subagent analysis results
* Uses Zod for runtime validation and converts to JSON Schema for SDK
*/
 
// Code Quality Analyzer output schema
export const CodeQualityResultSchema = z.object({
  file: z.string(),
  issues: z
    .array(
      z.object({
        line: z.number().default(0),
        severity: z.enum(['critical', 'high', 'medium', 'low', 'info']).default('medium'),
        category: z
          .enum([
            'security',
            'performance',
            'maintainability',
            'style',
            'bug-risk',
            'best-practice',
          ])
          .default('maintainability'),
        description: z.string(),
        suggestion: z.string().default(''),
      })
    )
    .default([]),
  overallScore: z.number().min(0).max(100).default(100),
  summary: z.string().default(''),
});
 
// Test Coverage Analyzer output schema
export const TestCoverageResultSchema = z.object({
  file: z.string(),
  hasTests: z.boolean().default(false),
  testFiles: z.array(z.string()).default([]),
  untestedPaths: z
    .array(
      z.object({
        type: z.enum(['function', 'class', 'branch', 'edge-case']).default('function'),
        location: z.string().default(''),
        priority: z.enum(['critical', 'high', 'medium', 'low']).default('medium'),
        reasoning: z.string().default(''),
        suggestedTest: z.string().default(''),
      })
    )
    .default([]),
  coverageEstimate: z.number().min(0).max(100).default(0),
  summary: z.string().default(''),
});
 
// Refactoring Suggester output schema
export const RefactoringSuggestionSchema = z.object({
  file: z.string(),
  suggestions: z
    .array(
      z.object({
        type: z
          .enum([
            'extract-function',
            'rename',
            'modernize',
            'simplify',
            'pattern-improvement',
          ])
          .default('simplify'),
        location: z.string().default(''),
        impact: z.enum(['low', 'medium', 'high']).default('medium'),
        description: z.string(),
        before: z.string().default(''),
        after: z.string().default(''),
        benefits: z.string().default(''),
      })
    )
    .default([]),
  summary: z.string().default(''),
});
 
// TypeScript type exports
export type CodeQualityResult = z.infer<typeof CodeQualityResultSchema>;
export type TestCoverageResult = z.infer<typeof TestCoverageResultSchema>;
export type RefactoringSuggestion = z.infer<typeof RefactoringSuggestionSchema>;
 
type JsonSchema = Record<string, unknown>;
const toJsonSchema = (schema: z.ZodTypeAny): JsonSchema =>
  (zodToJsonSchema as (s: unknown, options?: unknown) => unknown)(schema, {
    $refStrategy: 'root',
  }) as JsonSchema;
 
/**
* Convert Zod schemas to JSON Schema for SDK structured outputs
* Per SDK docs: https://platform.claude.com/docs/en/agent-sdk/structured-outputs
* Use $refStrategy: 'root' to properly inline all $ref definitions
*/
export const CodeQualityResultJSONSchema: JsonSchema = toJsonSchema(CodeQualityResultSchema);
export const TestCoverageResultJSONSchema: JsonSchema = toJsonSchema(TestCoverageResultSchema);
export const RefactoringSuggestionJSONSchema: JsonSchema = toJsonSchema(RefactoringSuggestionSchema);
