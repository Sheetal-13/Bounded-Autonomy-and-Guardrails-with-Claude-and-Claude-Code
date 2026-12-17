import { ReviewReport } from '../types/report-types';
 
/**
 * Report Generator
 * Converts ReviewReport to various output formats (Markdown, HTML, JSON)
 */
export class ReportGenerator {
  /**
   * Generate a Markdown report for PR comments
   */
  generateMarkdownReport(report: ReviewReport): string {
    const summary = report.summary ?? {
      totalFiles: 0,
      overallScore: 0,
      criticalIssues: 0,
      highPriorityTests: 0,
      refactoringOpportunities: 0,
    };
    const recommendations = report.recommendations ?? [];
    const fileReviews = report.fileReviews ?? [];
    const metadata = report.metadata ?? {
      analyzedAt: new Date().toISOString(),
      duration: 0,
      agentVersions: {},
    };
 
    const formattedRecs = recommendations
      .slice(0, 5)
      .map((rec, idx) => {
        const emoji = {
          critical: '🔴',
          high: '🟠',
          medium: '🟡',
          low: '🟢',
        }[rec.priority ?? 'medium'];
 
        const files = rec.files ?? [];
        return `${idx + 1}. ${emoji} **${rec.category ?? 'general'}**: ${rec.description}\n   - Files: ${files.join(', ')}`;
      })
      .join('\n\n');
 
    const formattedFiles = fileReviews
      .map((review) => {
        const file = review.file ?? 'unknown';
        const issues = review.codeQuality?.issues ?? [];
        const qualityScore = review.codeQuality?.overallScore ?? 0;
 
        const untestedPaths = review.testCoverage?.untestedPaths ?? [];
        const coverageEstimate = review.testCoverage?.coverageEstimate ?? 0;
 
        const suggestions = review.refactorings?.suggestions ?? [];
 
        const issueList = issues
          .slice(0, 3)
          .map((i) => `  - Line ${i.line ?? 0}: \`${i.severity ?? 'info'}\` ${i.description}`)
          .join('\n');
 
        const testList = untestedPaths
          .slice(0, 2)
          .map((p) => `  - \`${p.location ?? ''}\` (${p.priority ?? 'medium'} priority)`)
          .join('\n');
 
        const refactorList = suggestions
          .slice(0, 2)
          .map((s) => `  - **${s.type ?? 'simplify'}**: ${s.description}`)
          .join('\n');
 
        return `### \`${file}\`
**Quality Score:** ${qualityScore}/100 | **Coverage:** ${coverageEstimate}%
 
#### Issues (${issues.length})
${issueList || '  - None found'}
${issues.length > 3 ? `  - *...and ${issues.length - 3} more*` : ''}
 
#### Test Gaps (${untestedPaths.length})
${testList || '  - None found'}
${untestedPaths.length > 2 ? `  - *...and ${untestedPaths.length - 2} more*` : ''}
 
#### Refactoring Opportunities (${suggestions.length})
${refactorList || '  - None found'}
${suggestions.length > 2 ? `  - *...and ${suggestions.length - 2} more*` : ''}`;
      })
      .join('\n\n---\n\n');
 
    return `# Code Review Report
 
## Summary
 
| Metric | Value |
|--------|-------|
| **Overall Score** | ${summary.overallScore ?? 0}/100 |
| **Files Reviewed** | ${summary.totalFiles ?? 0} |
| **Critical Issues** | ${summary.criticalIssues ?? 0} |
| **High Priority Tests** | ${summary.highPriorityTests ?? 0} |
| **Refactoring Opportunities** | ${summary.refactoringOpportunities ?? 0} |
 
## Top Recommendations
 
${formattedRecs || 'No recommendations at this time.'}
 
## File Details
 
${formattedFiles || 'No file reviews available.'}
 
---
*Generated at ${metadata.analyzedAt ?? ''} • Duration: ${metadata.duration ?? 0}ms*
`;
  }
 
  /**
   * Generate an HTML report for web display
   */
  generateHTMLReport(report: ReviewReport): string {
    const summary = report.summary ?? {
      totalFiles: 0,
      overallScore: 0,
      criticalIssues: 0,
      highPriorityTests: 0,
      refactoringOpportunities: 0,
    };
    const recommendations = report.recommendations ?? [];
    const metadata = report.metadata ?? {
      analyzedAt: new Date().toISOString(),
      duration: 0,
      agentVersions: {},
    };
 
    const recList = recommendations
      .slice(0, 5)
      .map((r) => {
        const priority = r.priority ?? 'medium';
        const files = r.files ?? [];
        return `<li class="rec-${priority}">
      <span class="priority">${priority.toUpperCase()}</span>
      <strong>${r.category ?? 'general'}</strong>: ${r.description}
      <br><small>Files: ${files.join(', ')}</small>
    </li>`;
      })
      .join('');
 
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Code Review Report</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      max-width: 1000px;
      margin: 0 auto;
      padding: 24px;
      background: #f8f9fa;
      color: #212529;
    }
    h1 { color: #2c3e50; border-bottom: 3px solid #3498db; padding-bottom: 12px; }
    .summary {
      background: white;
      padding: 24px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      margin: 24px 0;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 16px;
    }
    .metric { text-align: center; }
    .metric-value { font-size: 2em; font-weight: bold; color: #3498db; }
    .metric-label { color: #6c757d; font-size: 0.9em; }
    ul { list-style: none; padding: 0; }
    li { padding: 12px; margin: 8px 0; border-radius: 4px; background: white; }
    .rec-critical { border-left: 4px solid #e74c3c; }
    .rec-high { border-left: 4px solid #f39c12; }
    .rec-medium { border-left: 4px solid #3498db; }
    .rec-low { border-left: 4px solid #27ae60; }
    .priority { font-weight: bold; margin-right: 8px; }
    .rec-critical .priority { color: #e74c3c; }
    .rec-high .priority { color: #e74c3c; }
    .rec-medium .priority { color: #3498db; }
    .rec-low .priority { color: #27ae60; }
    footer { text-align: center; color: #6c757d; margin-top: 32px; font-size: 0.9em; }
  </style>
</head>
<body>
  <h1>Code Review Report</h1>
 
  <div class="summary">
    <div class="metric">
      <div class="metric-value">${summary.overallScore ?? 0}</div>
      <div class="metric-label">Overall Score</div>
    </div>
    <div class="metric">
      <div class="metric-value">${summary.totalFiles ?? 0}</div>
      <div class="metric-label">Files Reviewed</div>
    </div>
    <div class="metric">
      <div class="metric-value">${summary.criticalIssues ?? 0}</div>
      <div class="metric-label">Critical Issues</div>
    </div>
    <div class="metric">
      <div class="metric-value">${summary.highPriorityTests ?? 0}</div>
      <div class="metric-label">Tests Needed</div>
    </div>
    <div class="metric">
      <div class="metric-value">${summary.refactoringOpportunities ?? 0}</div>
      <div class="metric-label">Refactorings</div>
    </div>
  </div>
 
  <h2>Top Recommendations</h2>
  <ul>${recList || '<li>No recommendations at this time.</li>'}</ul>
 
  <footer>
    Generated at ${metadata.analyzedAt ?? ''} • Duration: ${metadata.duration ?? 0}ms
  </footer>
</body>
</html>`;
  }
 
  /**
   * Generate formatted JSON report
   */
  generateJSONReport(report: ReviewReport): string {
    return JSON.stringify(report, null, 2);
  }
}
 