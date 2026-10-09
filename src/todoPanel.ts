import * as vscode from "vscode";
import { TodoItem } from "./todoScanner";

export class TodoTreeItem extends vscode.TreeItem {
  constructor(public readonly todo: TodoItem) {
    super(`[${todo.kind}] ${todo.text}`, vscode.TreeItemCollapsibleState.None);
    this.description = `${todo.file}:${todo.line}`;
    this.tooltip = `${todo.file}:${todo.line}:${todo.column + 1}\n${todo.text}`;
    this.command = {
      command: "todoPanel.jumpTo",
      title: "Jump to TODO",
      arguments: [todo],
    };
    this.iconPath = iconForKind(todo.kind);
  }
}

function iconForKind(kind: TodoItem["kind"]): vscode.ThemeIcon {
  switch (kind) {
    case "FIXME":
      return new vscode.ThemeIcon("error");
    case "HACK":
      return new vscode.ThemeIcon("warning");
    case "NOTE":
      return new vscode.ThemeIcon("info");
    default:
      return new vscode.ThemeIcon("checklist");
  }
}

export class TodoTreeProvider implements vscode.TreeDataProvider<TodoTreeItem> {
  private _onDidChangeTreeData = new vscode.EventEmitter<void>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  private items: TodoTreeItem[] = [];

  setTodos(todos: TodoItem[]): void {
    this.items = todos.map((t) => new TodoTreeItem(t));
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element: TodoTreeItem): vscode.TreeItem {
    return element;
  }

  getChildren(): TodoTreeItem[] {
    return this.items;
  }

  refresh(): void {
    this._onDidChangeTreeData.fire();
  }
}

export async function jumpToTodo(
  todo: TodoItem,
  workspace: typeof vscode.workspace
): Promise<void> {
  const uri = vscode.Uri.file(todo.file);
  const doc = await workspace.openTextDocument(uri);
  const editor = await vscode.window.showTextDocument(doc);
  const pos = new vscode.Position(todo.line - 1, todo.column);
  editor.selection = new vscode.Selection(pos, pos);
  editor.revealRange(new vscode.Range(pos, pos), vscode.TextEditorRevealType.InCenter);
}
