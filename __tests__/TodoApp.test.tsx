import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoApp from "../app/components/TodoApp";

const STORAGE_KEY = "todos";

async function renderAndWaitMounted() {
  render(<TodoApp />);
  await waitFor(() => screen.getByRole("heading", { name: "ToDo" }));
}

async function addTodo(user: ReturnType<typeof userEvent.setup>, text: string) {
  await user.type(screen.getByPlaceholderText(/新しいタスクを入力/), `${text}{Enter}`);
}

describe("TodoApp", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("初期表示", () => {
    it("「ToDo」という見出しが表示される", async () => {
      await renderAndWaitMounted();
      expect(screen.getByRole("heading", { name: "ToDo" })).toBeInTheDocument();
    });

    it("タスク入力フォームが表示される", async () => {
      await renderAndWaitMounted();
      expect(screen.getByPlaceholderText(/新しいタスクを入力/)).toBeInTheDocument();
    });

    it("タスクがゼロ件のときFilterBarが表示されない", async () => {
      await renderAndWaitMounted();
      expect(screen.queryByRole("button", { name: "すべて" })).not.toBeInTheDocument();
    });

    it("タスクがゼロ件のとき「タスクがありません」メッセージが表示される", async () => {
      await renderAndWaitMounted();
      expect(screen.getByText("タスクがありません。追加してみましょう！")).toBeInTheDocument();
    });
  });

  describe("localStorageとの連携", () => {
    it("localStorageに保存済みのtodosがマウント時に読み込まれて表示される", async () => {
      const saved = [{ id: "saved-1", text: "保存済みタスク", completed: false, createdAt: 1000 }];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      await renderAndWaitMounted();
      expect(screen.getByText("保存済みタスク")).toBeInTheDocument();
    });

    it("タスクを追加するとlocalStorageに保存される", async () => {
      const user = userEvent.setup();
      await renderAndWaitMounted();
      await addTodo(user, "保存テスト");
      await waitFor(() => {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
        expect(stored).toHaveLength(1);
        expect(stored[0].text).toBe("保存テスト");
      });
    });

    it("タスクを完了にするとlocalStorageのcompletedフラグが更新される", async () => {
      const user = userEvent.setup();
      await renderAndWaitMounted();
      await addTodo(user, "完了テスト");
      await user.click(screen.getByRole("checkbox"));
      await waitFor(() => {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
        expect(stored[0].completed).toBe(true);
      });
    });
  });

  describe("タスクの追加", () => {
    it("タスクを追加するとリストに表示される", async () => {
      const user = userEvent.setup();
      await renderAndWaitMounted();
      await addTodo(user, "買い物をする");
      expect(screen.getByText("買い物をする")).toBeInTheDocument();
    });

    it("タスクを追加するとFilterBarが表示される", async () => {
      const user = userEvent.setup();
      await renderAndWaitMounted();
      await addTodo(user, "タスク1");
      expect(screen.getByRole("button", { name: "すべて" })).toBeInTheDocument();
    });

    it("複数のタスクを追加できる", async () => {
      const user = userEvent.setup();
      await renderAndWaitMounted();
      await addTodo(user, "タスクA");
      await addTodo(user, "タスクB");
      await addTodo(user, "タスクC");
      expect(screen.getByText("タスクA")).toBeInTheDocument();
      expect(screen.getByText("タスクB")).toBeInTheDocument();
      expect(screen.getByText("タスクC")).toBeInTheDocument();
    });
  });

  describe("タスクの完了・削除", () => {
    it("チェックボックスをクリックするとタスクが完了済みになる", async () => {
      const user = userEvent.setup();
      await renderAndWaitMounted();
      await addTodo(user, "完了タスク");
      const checkbox = screen.getByRole("checkbox");
      expect(checkbox).not.toBeChecked();
      await user.click(checkbox);
      expect(checkbox).toBeChecked();
    });

    it("完了済みタスクのチェックボックスを再クリックすると未完了に戻る", async () => {
      const user = userEvent.setup();
      await renderAndWaitMounted();
      await addTodo(user, "トグルタスク");
      const checkbox = screen.getByRole("checkbox");
      await user.click(checkbox);
      expect(checkbox).toBeChecked();
      await user.click(checkbox);
      expect(checkbox).not.toBeChecked();
    });

    it("削除ボタンクリックでタスクがリストから消える", async () => {
      const user = userEvent.setup();
      await renderAndWaitMounted();
      await addTodo(user, "削除するタスク");
      expect(screen.getByText("削除するタスク")).toBeInTheDocument();
      await user.click(screen.getByTitle("削除"));
      expect(screen.queryByText("削除するタスク")).not.toBeInTheDocument();
    });

    it("最後のタスクを削除するとFilterBarが非表示になる", async () => {
      const user = userEvent.setup();
      await renderAndWaitMounted();
      await addTodo(user, "唯一のタスク");
      await user.click(screen.getByTitle("削除"));
      expect(screen.queryByRole("button", { name: "すべて" })).not.toBeInTheDocument();
    });
  });

  describe("タスクの編集", () => {
    it("タスクテキストをダブルクリックして編集・保存できる", async () => {
      const user = userEvent.setup();
      await renderAndWaitMounted();
      await addTodo(user, "編集前テキスト");
      await user.dblClick(screen.getByText("編集前テキスト"));
      const textarea = screen.getByDisplayValue("編集前テキスト");
      await user.clear(textarea);
      await user.type(textarea, "編集後テキスト");
      await user.click(screen.getByRole("button", { name: "保存" }));
      expect(screen.getByText("編集後テキスト")).toBeInTheDocument();
      expect(screen.queryByText("編集前テキスト")).not.toBeInTheDocument();
    });
  });

  describe("フィルタリング", () => {
    it("「未完了」フィルターで完了済みタスクが非表示になる", async () => {
      const user = userEvent.setup();
      await renderAndWaitMounted();
      await addTodo(user, "未完了タスク");
      await addTodo(user, "完了済みタスク");
      // 先頭（最新）の「完了済みタスク」を完了にする
      await user.click(screen.getAllByRole("checkbox")[0]);
      await user.click(screen.getByRole("button", { name: "未完了" }));
      expect(screen.getByText("未完了タスク")).toBeInTheDocument();
      expect(screen.queryByText("完了済みタスク")).not.toBeInTheDocument();
    });

    it("「完了済み」フィルターで未完了タスクが非表示になる", async () => {
      const user = userEvent.setup();
      await renderAndWaitMounted();
      await addTodo(user, "未完了タスク");
      await addTodo(user, "完了済みタスク");
      await user.click(screen.getAllByRole("checkbox")[0]);
      await user.click(screen.getByRole("button", { name: "完了済み" }));
      expect(screen.getByText("完了済みタスク")).toBeInTheDocument();
      expect(screen.queryByText("未完了タスク")).not.toBeInTheDocument();
    });

    it("「すべて」フィルターに戻すと全タスクが表示される", async () => {
      const user = userEvent.setup();
      await renderAndWaitMounted();
      await addTodo(user, "未完了タスク");
      await addTodo(user, "完了済みタスク");
      await user.click(screen.getAllByRole("checkbox")[0]);
      await user.click(screen.getByRole("button", { name: "完了済み" }));
      await user.click(screen.getByRole("button", { name: "すべて" }));
      expect(screen.getByText("未完了タスク")).toBeInTheDocument();
      expect(screen.getByText("完了済みタスク")).toBeInTheDocument();
    });

    it("「未完了」フィルター中に全タスク完了すると空のメッセージが表示される", async () => {
      const user = userEvent.setup();
      await renderAndWaitMounted();
      await addTodo(user, "タスク");
      await user.click(screen.getByRole("button", { name: "未完了" }));
      await user.click(screen.getByRole("checkbox"));
      expect(screen.getByText("未完了のタスクはありません")).toBeInTheDocument();
    });

    it("「完了済み」フィルター中にタスクがなければ空のメッセージが表示される", async () => {
      const user = userEvent.setup();
      await renderAndWaitMounted();
      await addTodo(user, "タスク");
      await user.click(screen.getByRole("button", { name: "完了済み" }));
      expect(screen.getByText("完了済みのタスクはありません")).toBeInTheDocument();
    });
  });

  describe("完了済みを削除", () => {
    it("完了済みを削除すると完了タスクのみ消えて未完了タスクは残る", async () => {
      const user = userEvent.setup();
      await renderAndWaitMounted();
      await addTodo(user, "残すタスク");
      await addTodo(user, "消すタスク");
      // 先頭（最新）の「消すタスク」を完了にする
      await user.click(screen.getAllByRole("checkbox")[0]);
      await user.click(screen.getByRole("button", { name: "完了済みを削除" }));
      expect(screen.getByText("残すタスク")).toBeInTheDocument();
      expect(screen.queryByText("消すタスク")).not.toBeInTheDocument();
    });
  });

  describe("残り件数の表示", () => {
    it("activeCountが未完了タスク数と一致する", async () => {
      const user = userEvent.setup();
      await renderAndWaitMounted();
      await addTodo(user, "タスク1");
      await addTodo(user, "タスク2");
      await addTodo(user, "タスク3");
      const checkboxes = screen.getAllByRole("checkbox");
      await user.click(checkboxes[0]); // 1件完了 → 残り2件
      expect(screen.getByText("2")).toBeInTheDocument();
    });

    it("全タスク完了時にactiveCountが0になる", async () => {
      const user = userEvent.setup();
      await renderAndWaitMounted();
      await addTodo(user, "タスク");
      await user.click(screen.getByRole("checkbox"));
      expect(screen.getByText("0")).toBeInTheDocument();
    });
  });
});
