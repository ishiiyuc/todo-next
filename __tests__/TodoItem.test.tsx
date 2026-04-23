import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoItem from "../app/components/TodoItem";
import { Todo } from "../app/types";

const baseTodo: Todo = {
  id: "test-id-1",
  text: "テストタスク",
  completed: false,
  createdAt: 1000000,
};

describe("TodoItem", () => {
  const onToggle = vi.fn();
  const onDelete = vi.fn();
  const onEdit = vi.fn();

  beforeEach(() => {
    onToggle.mockClear();
    onDelete.mockClear();
    onEdit.mockClear();
  });

  describe("表示", () => {
    it("todoのテキストが表示される", () => {
      render(<TodoItem todo={baseTodo} onToggle={onToggle} onDelete={onDelete} onEdit={onEdit} />);
      expect(screen.getByText("テストタスク")).toBeInTheDocument();
    });

    it("未完了タスクのチェックボックスはオフになっている", () => {
      render(<TodoItem todo={baseTodo} onToggle={onToggle} onDelete={onDelete} onEdit={onEdit} />);
      expect(screen.getByRole("checkbox")).not.toBeChecked();
    });

    it("完了済みタスクのチェックボックスはオンになっている", () => {
      render(
        <TodoItem
          todo={{ ...baseTodo, completed: true }}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      );
      expect(screen.getByRole("checkbox")).toBeChecked();
    });
  });

  describe("チェックボックス・削除", () => {
    it("チェックボックスをクリックするとonToggleがtodoのidで呼ばれる", async () => {
      const user = userEvent.setup();
      render(<TodoItem todo={baseTodo} onToggle={onToggle} onDelete={onDelete} onEdit={onEdit} />);
      await user.click(screen.getByRole("checkbox"));
      expect(onToggle).toHaveBeenCalledOnce();
      expect(onToggle).toHaveBeenCalledWith("test-id-1");
    });

    it("削除ボタンをクリックするとonDeleteがtodoのidで呼ばれる", async () => {
      const user = userEvent.setup();
      render(<TodoItem todo={baseTodo} onToggle={onToggle} onDelete={onDelete} onEdit={onEdit} />);
      await user.click(screen.getByTitle("削除"));
      expect(onDelete).toHaveBeenCalledOnce();
      expect(onDelete).toHaveBeenCalledWith("test-id-1");
    });
  });

  describe("編集モード突入", () => {
    it("テキストをダブルクリックすると編集用textareaが表示される", async () => {
      const user = userEvent.setup();
      render(<TodoItem todo={baseTodo} onToggle={onToggle} onDelete={onDelete} onEdit={onEdit} />);
      await user.dblClick(screen.getByText("テストタスク"));
      expect(screen.getByRole("textbox")).toBeInTheDocument();
      expect(screen.getByRole("textbox")).toHaveValue("テストタスク");
    });

    it("編集ボタンクリックでも編集モードに入る", async () => {
      const user = userEvent.setup();
      render(<TodoItem todo={baseTodo} onToggle={onToggle} onDelete={onDelete} onEdit={onEdit} />);
      await user.click(screen.getByTitle("編集"));
      expect(screen.getByRole("textbox")).toBeInTheDocument();
    });
  });

  describe("編集の保存", () => {
    it("保存ボタンクリックでonEditがidと新テキストで呼ばれ編集モードを終了する", async () => {
      const user = userEvent.setup();
      render(<TodoItem todo={baseTodo} onToggle={onToggle} onDelete={onDelete} onEdit={onEdit} />);
      await user.dblClick(screen.getByText("テストタスク"));
      const textarea = screen.getByRole("textbox");
      await user.clear(textarea);
      await user.type(textarea, "編集後テキスト");
      await user.click(screen.getByRole("button", { name: "保存" }));
      expect(onEdit).toHaveBeenCalledOnce();
      expect(onEdit).toHaveBeenCalledWith("test-id-1", "編集後テキスト");
      expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    });

    it("EnterキーでonEditが呼ばれ編集モードを終了する", async () => {
      const user = userEvent.setup();
      render(<TodoItem todo={baseTodo} onToggle={onToggle} onDelete={onDelete} onEdit={onEdit} />);
      await user.dblClick(screen.getByText("テストタスク"));
      const textarea = screen.getByRole("textbox");
      await user.clear(textarea);
      await user.type(textarea, "Enterで保存");
      await user.keyboard("{Enter}");
      expect(onEdit).toHaveBeenCalledOnce();
      expect(onEdit).toHaveBeenCalledWith("test-id-1", "Enterで保存");
      expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    });

    it("保存テキストの前後空白はトリムされる", async () => {
      const user = userEvent.setup();
      render(<TodoItem todo={baseTodo} onToggle={onToggle} onDelete={onDelete} onEdit={onEdit} />);
      await user.dblClick(screen.getByText("テストタスク"));
      const textarea = screen.getByRole("textbox");
      await user.clear(textarea);
      await user.type(textarea, "  スペースあり  ");
      await user.click(screen.getByRole("button", { name: "保存" }));
      expect(onEdit).toHaveBeenCalledWith("test-id-1", "スペースあり");
    });
  });

  describe("編集のキャンセル", () => {
    it("Escapeキーで編集をキャンセルし元のテキストが表示される", async () => {
      const user = userEvent.setup();
      render(<TodoItem todo={baseTodo} onToggle={onToggle} onDelete={onDelete} onEdit={onEdit} />);
      await user.dblClick(screen.getByText("テストタスク"));
      const textarea = screen.getByRole("textbox");
      await user.clear(textarea);
      await user.type(textarea, "変更中テキスト");
      await user.keyboard("{Escape}");
      expect(onEdit).not.toHaveBeenCalled();
      expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
      expect(screen.getByText("テストタスク")).toBeInTheDocument();
    });

    it("キャンセルボタンで編集をキャンセルしonEditが呼ばれない", async () => {
      const user = userEvent.setup();
      render(<TodoItem todo={baseTodo} onToggle={onToggle} onDelete={onDelete} onEdit={onEdit} />);
      await user.dblClick(screen.getByText("テストタスク"));
      await user.click(screen.getByRole("button", { name: "キャンセル" }));
      expect(onEdit).not.toHaveBeenCalled();
      expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    });
  });

  describe("境界値・異常系", () => {
    it("空文字で保存しようとしてもonEditが呼ばれず編集モードのままになる", async () => {
      const user = userEvent.setup();
      render(<TodoItem todo={baseTodo} onToggle={onToggle} onDelete={onDelete} onEdit={onEdit} />);
      await user.dblClick(screen.getByText("テストタスク"));
      const textarea = screen.getByRole("textbox");
      await user.clear(textarea);
      await user.click(screen.getByRole("button", { name: "保存" }));
      expect(onEdit).not.toHaveBeenCalled();
      expect(screen.getByRole("textbox")).toBeInTheDocument();
    });

    it("空白のみのテキストでEnterを押してもonEditが呼ばれない", async () => {
      const user = userEvent.setup();
      render(<TodoItem todo={baseTodo} onToggle={onToggle} onDelete={onDelete} onEdit={onEdit} />);
      await user.dblClick(screen.getByText("テストタスク"));
      const textarea = screen.getByRole("textbox");
      await user.clear(textarea);
      await user.type(textarea, "   ");
      await user.keyboard("{Enter}");
      expect(onEdit).not.toHaveBeenCalled();
    });

    it("Shift+Enterでは保存されず編集モードのままになる", async () => {
      const user = userEvent.setup();
      render(<TodoItem todo={baseTodo} onToggle={onToggle} onDelete={onDelete} onEdit={onEdit} />);
      await user.dblClick(screen.getByText("テストタスク"));
      const textarea = screen.getByRole("textbox");
      await user.clear(textarea);
      await user.type(textarea, "改行テスト");
      await user.keyboard("{Shift>}{Enter}{/Shift}");
      expect(onEdit).not.toHaveBeenCalled();
      expect(screen.getByRole("textbox")).toBeInTheDocument();
    });
  });
});
