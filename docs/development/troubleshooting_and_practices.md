# Troubleshooting & Best Practices

## Common Issues & Solutions

### 1. Agent Terminated Error

- **Cause**: Complexity too high or context limit reached.
- **Solution**: Break down tasks into smaller subtasks.
- **Prevention**: Always start with **Planning Mode** for complex features.

### 2. Extension Compatibility

- **Issue**: C# Dev Kit and some Microsoft proprietary extensions do not work.
- **Workaround**: Use OpenVSX alternatives or community forks.
- **Note**: For this SaaS (JS/TS stack), this is not an issue as it is fully supported.

### 3. Knowledge Base Sync

- **Issue**: Agent does not remember project patterns.
- **Solution**: Check **Settings → Knowledge Base** to verify storage is enabled.
- **Action**: Manually add rules for critical conventions if necessary.

---

## Best Practices Summary

### 1. Plan First

- **Rule**: Use **Planning Mode** for any task estimated to take >30 minutes.
- **Why**: Prevents wandering and helps manage context limits.

### 2. Artifacts are King

- **Rule**: Always review Artifacts (Plans, Reports) *before* approving code.
- **Why**: Trusting code blindly leads to regressions. Artifacts represent the "contract".

### 3. Parallelize Wisely

- **Rule**:
  - Use **Multiple Agents** for independent tasks.
  - Use **Single Agent** for tasks with strong dependencies (to share context).

### 4. Browser Testing

- **Rule**: Activate **Browser Agent** for every UI feature verification.
- **Why**: Visual bugs are missed by unit tests.

### 5. Knowledge Base

- **Rule**: Invest time upfront to setup rules (Project Standards).
- **Benefit**: Saves time explaining conventions repeatedly.
