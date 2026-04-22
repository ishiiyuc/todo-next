"use client";

import { FilterType } from "../types";

interface Props {
  current: FilterType;
  onChange: (filter: FilterType) => void;
  activeCount: number;
  completedCount: number;
  onClearCompleted: () => void;
}

const FILTERS: { label: string; value: FilterType }[] = [
  { label: "すべて", value: "all" },
  { label: "未完了", value: "active" },
  { label: "完了済み", value: "completed" },
];

export default function FilterBar({ current, onChange, activeCount, completedCount, onClearCompleted }: Props) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
      <span className="text-gray-500 dark:text-gray-400">
        残り <strong className="text-gray-700 dark:text-gray-200">{activeCount}</strong> 件
      </span>

      <div className="flex gap-1">
        {FILTERS.map(({ label, value }) => (
          <button
            key={value}
            onClick={() => onChange(value)}
            className={`px-3 py-1 rounded-md transition-colors ${
              current === value
                ? "bg-blue-500 text-white"
                : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <button
        onClick={onClearCompleted}
        disabled={completedCount === 0}
        className="text-gray-400 hover:text-red-500 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
      >
        完了済みを削除
      </button>
    </div>
  );
}
