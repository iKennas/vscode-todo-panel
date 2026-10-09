import * as vscode from "vscode";
import { jumpToTodo, TodoTreeProvider } from "./todoPanel";
import { scanWorkspace } from "./workspaceScanner";

let treeProvider: TodoTreeProvider;

export function activate(context: vscode.ExtensionContext): void {
  treeProvider = new TodoTreeProvider();

  context.subscriptions.push(
    vscode.window.registerTreeDataProvider("todoPanel.todos", treeProvider),
    vscode.commands.registerCommand("todoPanel.refresh", () => refreshTodos()),
    vscode.commands.registerCommand("todoPanel.jumpTo", (todo) =>
      jumpToTodo(todo, vscode.workspace)
    )
  );

  refreshTodos();

  context.subscriptions.push(
    vscode.workspace.onDidSaveTextDocument(() => refreshTodos()),
    vscode.workspace.onDidCreateFiles(() => refreshTodos()),
    vscode.workspace.onDidDeleteFiles(() => refreshTodos())
  );
}

function refreshTodos(): void {
  const folders = vscode.workspace.workspaceFolders;
  if (!folders?.length) {
    treeProvider.setTodos([]);
    return;
  }

  const all = folders.flatMap((f) => scanWorkspace(f.uri.fsPath));
  treeProvider.setTodos(all);
}

export function deactivate(): void {}
