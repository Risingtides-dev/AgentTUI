# Agent TUI - Troubleshooting Guide

## Common Issues and Solutions

### 1. Application Won't Start

**Error: `Cannot find module 'react'`**
```bash
# Solution: Install dependencies
bun install
```

**Error: `EPERM` or permission denied**
```bash
# Solution: Check node_modules permissions
rm -rf node_modules
bun install
```

**Error: `Raw mode is not supported`**
```bash
# This is expected when running in non-interactive terminals
# Solution: Run in a real terminal (not via background process)
bun src/index.tsx
```

### 2. No Agents Showing

**Problem:** Agent list shows "(0)" even though you have configs

**Solutions:**
```bash
# Check if ~/.agents directory exists
ls -la ~/.agents

# Check if YAML files are valid
cat ~/.agents/example-agent.yaml

# Check file permissions
chmod 644 ~/.agents/*.yaml

# Verify YAML syntax
bun -e "console.log(require('yaml').parse(require('fs').readFileSync(process.env.HOME + '/.agents/example-agent.yaml', 'utf8')))"
```

**Common YAML errors:**
- Missing required fields (name, description)
- Invalid indentation
- Missing colon after field name
- Invalid mode (must be 'subagent' or 'root')

### 3. OpenCode Connection Issues

**Problem:** Status shows "○ disconnected"

**Solutions:**
```bash
# Check if OpenCode is running
curl http://localhost:10240/session

# If not running, start OpenCode backend
# (See OpenCode documentation)

# Check different port
# Edit src/store.ts and change openCodeUrl

# Check firewall
# Ensure localhost:10240 is not blocked
```

**Expected response from working backend:**
```json
{
  "sessions": [...]
}
```

### 4. SSE Stream Not Working

**Problem:** Real-time updates not appearing

**Debug steps:**
```bash
# Test SSE endpoint manually
curl http://localhost:10240/stream

# Check browser console (if OpenCode has web UI)

# Verify EventSource is working
node -e "const ES = require('eventsource'); const es = new ES('http://localhost:10240/stream'); es.onmessage = console.log; setTimeout(() => es.close(), 5000)"
```

### 5. Form Validation Errors

**Error: "Name must be lowercase, no spaces"**
```
Valid:   my-agent, test_agent, agent123
Invalid: My Agent, my agent, my.agent
```

**Error: "Max steps must be between 1 and 100"**
```
Valid:   1, 25, 50, 100
Invalid: 0, -1, 101, abc
```

### 6. Keyboard Input Not Working

**Problem:** Keys don't do anything

**Solutions:**
- Ensure terminal supports raw mode
- Try different terminal (iTerm2, Terminal.app, etc.)
- Check if another process is capturing input
- Restart the application with `q` and relaunch

### 7. TypeScript Compilation Errors

```bash
# Run type check
bun run typecheck

# Common fixes:
# 1. Restart TypeScript server (if using editor)
# 2. Clear build cache
rm -rf dist/
# 3. Reinstall dependencies
rm -rf node_modules
bun install
```

### 8. Agent YAML Won't Save

**Problem:** Changes don't persist

**Debug:**
```bash
# Check write permissions
touch ~/.agents/test.yaml
rm ~/.agents/test.yaml

# Check disk space
df -h

# Check if file is locked
lsof ~/.agents/example-agent.yaml
```

### 9. UI Rendering Issues

**Problem:** Text overlaps or layout is broken

**Solutions:**
- Ensure terminal size is at least 80x24
- Try resizing terminal
- Check TERM environment variable
```bash
echo $TERM
# Should be: xterm-256color or similar
```

### 10. Performance Issues

**Problem:** UI is slow or laggy

**Debug:**
```bash
# Check number of agents
ls ~/.agents/*.yaml | wc -l

# Check agent file sizes
ls -lh ~/.agents/

# Check system resources
top
```

**Solutions:**
- Limit agent configs to < 100
- Keep systemPrompt fields under 1000 characters
- Use filter (`/`) to narrow down list

## Debug Mode

Run with debug output:
```bash
DEBUG=* bun src/index.tsx 2> debug.log
```

Check debug.log for detailed error messages.

## Get Help

1. Check this troubleshooting guide
2. Review `DEVELOPMENT.md` for architecture details
3. Check `README-ink.md` for usage instructions
4. Review TypeScript errors with `bun run typecheck`
5. Check network requests in OpenCode logs

## Known Limitations

1. **Raw mode requirement**: Ink requires stdin to support raw mode
2. **Single terminal**: Can't run multiple instances in same terminal
3. **No mouse support**: Keyboard only (by design)
4. **Synchronous YAML**: Large configs may cause brief pause on load
5. **No undo**: Agent edits are immediate (no confirmation)

## Development Issues

### Lint Errors
```bash
bun run lint
# Fix automatically
bun run lint --fix
```

### Build Errors
```bash
bun run build
# Clear dist and retry
rm -rf dist && bun run build
```

### Module Resolution
```bash
# Ensure tsconfig.json has correct settings
{
  "moduleResolution": "bundler",
  "allowImportingTsExtensions": false
}
```

## Emergency Recovery

If application is completely broken:
```bash
# 1. Kill all processes
pkill -f "bun.*index"

# 2. Clean everything
rm -rf node_modules dist

# 3. Reinstall
bun install

# 4. Test
bun run typecheck
bun src/index.tsx
```

## Reporting Issues

When reporting issues, include:
1. Error message (full text)
2. Command used
3. Output of `bun --version`
4. Output of `node --version`
5. OS and terminal type
6. Contents of problem YAML file (if relevant)
7. Output of `bun run typecheck`

## Still Stuck?

Check:
- `package.json` - ensure dependencies match versions
- `tsconfig.json` - ensure settings are correct
- Sample agent files in `~/.agents/`
- OpenCode backend status
- Terminal compatibility

For OpenCode-specific issues, consult OpenCode documentation.

