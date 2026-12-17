# Code Review Report
 
## Summary
 
| Metric | Value |
|--------|-------|
| **Overall Score** | 35/100 |
| **Files Reviewed** | 1 |
| **Critical Issues** | 3 |
| **High Priority Tests** | 7 |
| **Refactoring Opportunities** | 6 |
 
## Top Recommendations
 
1. 🔴 **Security**: SQL Injection vulnerabilities must be fixed immediately. All three search functions use unsafe string concatenation/template literals instead of parameterized queries. This violates OWASP Top 10 (A03: Injection) and existing secure patterns in the codebase.
   - Files: src/todo.ts

2. 🔴 **Authorization**: IDOR vulnerability in getTodosByUser() - no authorization checks to prevent users from accessing other users' todos. This violates OWASP A01: Broken Access Control and poses significant data breach risk.
   - Files: src/todo.ts

3. 🔴 **Testing**: Zero test coverage on three new database functions. Minimum 25 test cases required including SQL injection prevention, input validation, authorization boundaries, error scenarios, and concurrent access patterns.
   - Files: src/todo.ts

4. 🟠 **Performance**: Missing database indexes on search columns (title, completed, user_id) and no result pagination. Functions will perform full table scans and potentially cause memory exhaustion as data grows.
   - Files: src/todo.ts

5. 🟠 **Code Quality**: 60% code duplication across three search functions. Extract common query building, validation, and error handling logic into reusable helpers to improve maintainability and reduce technical debt.
   - Files: src/todo.ts
 
## File Details
 
### `src/todo.ts`
**Quality Score:** 35/100 | **Coverage:** 0%
 
#### Issues (12)
  - Line 115: `critical` SQL Injection vulnerability in searchTodos() - keyword parameter passed directly to SQL query using template literal without parameterized query protection. Attackers could inject SQL keywords like '; DROP TABLE todos; --'
  - Line 125: `critical` SQL Injection vulnerability in searchTodosByStatus() - completed parameter concatenated directly into query string. Status field should be strictly validated against enum, not user-controlled string.
  - Line 135: `critical` Insecure Direct Object Reference (IDOR) vulnerability in getTodosByUser() - no authorization check to verify requesting user has permission to access the target user's todos. Any authenticated user can retrieve anyone's todos.
  - *...and 9 more*
 
#### Test Gaps (9)
  - `searchTodos(keyword: string)` (critical priority)
  - `searchTodosByStatus(completed: string)` (critical priority)
  - *...and 7 more*
 
#### Refactoring Opportunities (6)
  - **extract-function**: Extract duplicate query building logic into reusable helper function
  - **extract-function**: Extract input validation into unified abstraction function
  - *...and 4 more*
 
---
*Generated at 2026-12-17T00:00:00Z • Duration: 180ms*
