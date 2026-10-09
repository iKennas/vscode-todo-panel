# vscode-todo-panel

A VS Code extension that scans your workspace for `TODO`, `FIXME`, `HACK`, and `NOTE`
comments and lists them in a dedicated Explorer panel, sorted by priority.

## Features

- Scans common source files across the open workspace
- Sorts `FIXME` before `HACK`, then `TODO`, then `NOTE`
- Click any item to jump straight to the line in the editor
- Auto-refreshes when files are saved, created, or deleted

## Install / develop

```bash
npm install
npm run compile
```

Press F5 in VS Code to launch an Extension Development Host with the panel loaded.

## Commands

| Command | Description |
|---------|-------------|
| `TODO Panel: Refresh TODOs` | Re-scan the workspace |

## Layout

```
src/todoScanner.ts      pure parsing + sorting (tested)
src/workspaceScanner.ts filesystem walk + scan (tested)
src/todoPanel.ts        tree view + jump-to-line
src/extension.ts        activation + refresh hooks
```

## Test

```bash
npm test
```

## License

MIT
