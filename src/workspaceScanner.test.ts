import { describe, expect, it } from "vitest";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { scanWorkspace, shouldScanFile, shouldSkipDir } from "./workspaceScanner";

describe("workspaceScanner", () => {
  it("skips node_modules", () => {
    expect(shouldSkipDir("node_modules")).toBe(true);
    expect(shouldSkipDir("src")).toBe(false);
  });

  it("scans known extensions", () => {
    expect(shouldScanFile("app.ts")).toBe(true);
    expect(shouldScanFile("image.png")).toBe(false);
  });

  it("scans a temp workspace", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "todo-scan-"));
    fs.writeFileSync(path.join(dir, "a.ts"), "// TODO test item\n");
    fs.mkdirSync(path.join(dir, "node_modules"));
    fs.writeFileSync(path.join(dir, "node_modules", "x.ts"), "// TODO hidden\n");

    const todos = scanWorkspace(dir);
    expect(todos).toHaveLength(1);
    expect(todos[0].text).toBe("test item");

    fs.rmSync(dir, { recursive: true, force: true });
  });
});
