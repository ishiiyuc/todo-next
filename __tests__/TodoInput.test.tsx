import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoInput from "../app/components/TodoInput";

describe("TodoInput", () => {
  const onAdd = vi.fn();

  beforeEach(() => {
    onAdd.mockClear();
  });

  describe("初期表示", () => {
    it("テキストエリアとボタンがレンダリングされる", () => {
      render(<TodoInput onAdd={onAdd} />);
      expect(screen.getByRole("textbox")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "追加" })).toBeInTheDocument();
    });

    it("テキストエリアが空の状態で追加ボタンが無効化されている", () => {
      render(<TodoInput onAdd={onAdd} />);
      expect(screen.getByRole("button", { name: "追加" })).toBeDisabled();
    });
  });

  describe("ボタン送信", () => {
    it("テキスト入力後に追加ボタンが有効になる", async () => {
      const user = userEvent.setup();
      render(<TodoInput onAdd={onAdd} />);
      await user.type(screen.getByRole("textbox"), "タスク");
      expect(screen.getByRole("button", { name: "追加" })).toBeEnabled();
    });

    it("追加ボタンクリックでonAddがトリムされたテキストで呼ばれる", async () => {
      const user = userEvent.setup();
      render(<TodoInput onAdd={onAdd} />);
      await user.type(screen.getByRole("textbox"), "テストタスク");
      await user.click(screen.getByRole("button", { name: "追加" }));
      expect(onAdd).toHaveBeenCalledOnce();
      expect(onAdd).toHaveBeenCalledWith("テストタスク");
    });

    it("送信後にテキストエリアが空になる", async () => {
      const user = userEvent.setup();
      render(<TodoInput onAdd={onAdd} />);
      await user.type(screen.getByRole("textbox"), "タスク");
      await user.click(screen.getByRole("button", { name: "追加" }));
      expect(screen.getByRole("textbox")).toHaveValue("");
    });

    it("前後の空白をトリムしてonAddを呼ぶ", async () => {
      const user = userEvent.setup();
      render(<TodoInput onAdd={onAdd} />);
      await user.type(screen.getByRole("textbox"), "  前後スペース  ");
      await user.click(screen.getByRole("button", { name: "追加" }));
      expect(onAdd).toHaveBeenCalledWith("前後スペース");
    });
  });

  describe("キーボード操作", () => {
    it("EnterキーでonAddが呼ばれ入力がクリアされる", async () => {
      const user = userEvent.setup();
      render(<TodoInput onAdd={onAdd} />);
      const textarea = screen.getByRole("textbox");
      await user.type(textarea, "Enterで追加");
      await user.keyboard("{Enter}");
      expect(onAdd).toHaveBeenCalledOnce();
      expect(onAdd).toHaveBeenCalledWith("Enterで追加");
      expect(textarea).toHaveValue("");
    });

    it("Shift+Enterでは送信されず改行が挿入される", async () => {
      const user = userEvent.setup();
      render(<TodoInput onAdd={onAdd} />);
      const textarea = screen.getByRole("textbox");
      await user.type(textarea, "1行目");
      await user.keyboard("{Shift>}{Enter}{/Shift}");
      expect(onAdd).not.toHaveBeenCalled();
      expect(textarea).toHaveValue("1行目\n");
    });
  });

  describe("境界値・異常系", () => {
    it("空白のみの入力ではボタンクリックしてもonAddが呼ばれない", async () => {
      const user = userEvent.setup();
      render(<TodoInput onAdd={onAdd} />);
      // スペースのみ入力（ボタンはdisabledだが念のため直接submitで確認）
      const textarea = screen.getByRole("textbox");
      await user.type(textarea, "   ");
      // submitイベントを直接発火
      textarea.closest("form")!.dispatchEvent(new Event("submit", { bubbles: true }));
      expect(onAdd).not.toHaveBeenCalled();
    });

    it("空白のみの入力でEnterキーを押してもonAddが呼ばれない", async () => {
      const user = userEvent.setup();
      render(<TodoInput onAdd={onAdd} />);
      const textarea = screen.getByRole("textbox");
      await user.type(textarea, "   ");
      await user.keyboard("{Enter}");
      expect(onAdd).not.toHaveBeenCalled();
    });
  });
});
