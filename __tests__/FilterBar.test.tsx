import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FilterBar from "../app/components/FilterBar";
import { FilterType } from "../app/types";

describe("FilterBar", () => {
  const onChange = vi.fn();
  const onClearCompleted = vi.fn();

  const defaultProps = {
    current: "all" as FilterType,
    onChange,
    activeCount: 3,
    completedCount: 2,
    onClearCompleted,
  };

  beforeEach(() => {
    onChange.mockClear();
    onClearCompleted.mockClear();
  });

  describe("フィルターボタン表示", () => {
    it("すべて・未完了・完了済みの3つのフィルターボタンが表示される", () => {
      render(<FilterBar {...defaultProps} />);
      expect(screen.getByRole("button", { name: "すべて" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "未完了" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "完了済み" })).toBeInTheDocument();
    });

    it("currentがallのとき「すべて」ボタンがアクティブスタイル(青背景)になる", () => {
      render(<FilterBar {...defaultProps} current="all" />);
      expect(screen.getByRole("button", { name: "すべて" })).toHaveClass("bg-blue-500");
      expect(screen.getByRole("button", { name: "未完了" })).not.toHaveClass("bg-blue-500");
      expect(screen.getByRole("button", { name: "完了済み" })).not.toHaveClass("bg-blue-500");
    });

    it("currentがactiveのとき「未完了」ボタンがアクティブスタイルになる", () => {
      render(<FilterBar {...defaultProps} current="active" />);
      expect(screen.getByRole("button", { name: "未完了" })).toHaveClass("bg-blue-500");
      expect(screen.getByRole("button", { name: "すべて" })).not.toHaveClass("bg-blue-500");
    });

    it("currentがcompletedのとき「完了済み」ボタンがアクティブスタイルになる", () => {
      render(<FilterBar {...defaultProps} current="completed" />);
      expect(screen.getByRole("button", { name: "完了済み" })).toHaveClass("bg-blue-500");
      expect(screen.getByRole("button", { name: "すべて" })).not.toHaveClass("bg-blue-500");
    });
  });

  describe("件数表示", () => {
    it("activeCountが正しく表示される", () => {
      render(<FilterBar {...defaultProps} activeCount={5} />);
      expect(screen.getByText("5")).toBeInTheDocument();
    });

    it("activeCountが0のとき0が表示される", () => {
      render(<FilterBar {...defaultProps} activeCount={0} />);
      expect(screen.getByText("0")).toBeInTheDocument();
    });
  });

  describe("フィルター切り替え", () => {
    it("「すべて」クリックでonChangeがallで呼ばれる", async () => {
      const user = userEvent.setup();
      render(<FilterBar {...defaultProps} current="active" />);
      await user.click(screen.getByRole("button", { name: "すべて" }));
      expect(onChange).toHaveBeenCalledOnce();
      expect(onChange).toHaveBeenCalledWith("all");
    });

    it("「未完了」クリックでonChangeがactiveで呼ばれる", async () => {
      const user = userEvent.setup();
      render(<FilterBar {...defaultProps} />);
      await user.click(screen.getByRole("button", { name: "未完了" }));
      expect(onChange).toHaveBeenCalledOnce();
      expect(onChange).toHaveBeenCalledWith("active");
    });

    it("「完了済み」クリックでonChangeがcompletedで呼ばれる", async () => {
      const user = userEvent.setup();
      render(<FilterBar {...defaultProps} />);
      await user.click(screen.getByRole("button", { name: "完了済み" }));
      expect(onChange).toHaveBeenCalledOnce();
      expect(onChange).toHaveBeenCalledWith("completed");
    });
  });

  describe("完了済みを削除ボタン", () => {
    it("completedCountが0のとき削除ボタンが無効化される", () => {
      render(<FilterBar {...defaultProps} completedCount={0} />);
      expect(screen.getByRole("button", { name: "完了済みを削除" })).toBeDisabled();
    });

    it("completedCountが1以上のとき削除ボタンが有効になる", () => {
      render(<FilterBar {...defaultProps} completedCount={1} />);
      expect(screen.getByRole("button", { name: "完了済みを削除" })).toBeEnabled();
    });

    it("削除ボタンクリックでonClearCompletedが呼ばれる", async () => {
      const user = userEvent.setup();
      render(<FilterBar {...defaultProps} completedCount={2} />);
      await user.click(screen.getByRole("button", { name: "完了済みを削除" }));
      expect(onClearCompleted).toHaveBeenCalledOnce();
    });

    it("無効状態の削除ボタンをクリックしてもonClearCompletedが呼ばれない", async () => {
      const user = userEvent.setup();
      render(<FilterBar {...defaultProps} completedCount={0} />);
      await user.click(screen.getByRole("button", { name: "完了済みを削除" }));
      expect(onClearCompleted).not.toHaveBeenCalled();
    });
  });
});
