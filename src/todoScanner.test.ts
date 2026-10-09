import { describe, expect, it } from "vitest";
import { parseTodoLine, scanContent, sortTodos } from "./todoScanner";

describe("parseTodoLine", () => {
  it("parses // TODO comments", () => {
    const item = parseTodoLine("// TODO: fix this", "a.ts", 1);
    expect(item).toMatchObject({ kind: "TODO", text: "fix this", line: 1 });
  });

  it("parses FIXME with higher priority", () => {
    const item = parseTodoLine("// FIXME broken", "a.ts", 5);
    expect(item?.kind).toBe("FIXME");
    expect(item?.priority).toBe(0);
  });

  it("returns null for non-todo lines", () => {
    expect(parseTodoLine("const x = 1;", "a.ts", 1)).toBeNull();
  });
});

describe("scanContent", () => {
  it("finds multiple markers and sorts by priority", () => {
    const src = [
      "// TODO later",
      "// FIXME urgent",
      "# HACK workaround",
    ].join("\n");

    const todos = scanContent(src, "test.py");
    expect(todos).toHaveLength(3);
    expect(todos[0].kind).toBe("FIXME");
    expect(todos[1].kind).toBe("HACK");
    expect(todos[2].kind).toBe("TODO");
  });
});

describe("sortTodos", () => {
  it("sorts by priority then file then line", () => {
    const todos = sortTodos([
      { kind: "TODO", text: "a", file: "b.ts", line: 2, column: 0, priority: 2 },
      { kind: "FIXME", text: "b", file: "a.ts", line: 1, column: 0, priority: 0 },
    ]);
    expect(todos[0].kind).toBe("FIXME");
  });
});
