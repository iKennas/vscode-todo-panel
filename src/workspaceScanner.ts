import * as fs from "fs";
import * as path from "path";
import { scanContent, TodoItem, sortTodos } from "./todoScanner";

const SKIP_DIRS = new Set([
  "node_modules",
  ".git",
  "out",
  "dist",
  "build",
  ".next",
]);

const EXTENSIONS = new Set([
  ".ts", ".tsx", ".js", ".jsx", ".py", ".go", ".rs",
  ".java", ".cs", ".rb", ".php", ".vue", ".svelte",
  ".md", ".yaml", ".yml", ".json", ".html", ".css",
]);

export function shouldScanFile(filePath: string): boolean {
  const ext = path.extname(filePath).toLowerCase();
  return EXTENSIONS.has(ext);
}

export function shouldSkipDir(dirName: string): boolean {
  return SKIP_DIRS.has(dirName);
}

export function walkDirectory(root: string): string[] {
  const files: string[] = [];

  function walk(dir: string): void {
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!shouldSkipDir(entry.name)) walk(full);
      } else if (entry.isFile() && shouldScanFile(full)) {
        files.push(full);
      }
    }
  }

  walk(root);
  return files;
}

export function scanWorkspace(root: string): TodoItem[] {
  const files = walkDirectory(root);
  const todos: TodoItem[] = [];

  for (const file of files) {
    let content: string;
    try {
      content = fs.readFileSync(file, "utf8");
    } catch {
      continue;
    }
    todos.push(...scanContent(content, file));
  }

  return sortTodos(todos);
}
