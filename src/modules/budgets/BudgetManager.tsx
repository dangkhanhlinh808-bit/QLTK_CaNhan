"use client";

import React, { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { formatCurrency, formatMonthLabel } from "@/core/utils/format";
import { useExpenseStore } from "@/modules/store/ExpenseProvider";

export function BudgetManager() {
  const {
    snapshot,
    selectedMonth,
    budgetStatuses,
    upsertBudget,
    deleteBudget,
  } = useExpenseStore();

  const expenseCategories = useMemo(
    () => snapshot.categories.filter((c) => c.type === "expense"),
    [snapshot.categories]
  );

  const [categoryId, setCategoryId] = useState(
    () => expenseCategories[0]?.id ?? ""
  );
  const [limitText, setLimitText] = useState("3000000");

  const handleSaveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    const limit = Number(limitText.replace(/[^\d]/g, ""));
    if (!categoryId || !limit || limit <= 0) return;
    await upsertBudget(categoryId, selectedMonth, limit);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Ngân sách {formatMonthLabel(selectedMonth)}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Đặt hạn mức chi tiêu theo từng danh mục để kiểm soát dòng tiền tốt hơn
        </p>
      </div>

      <form
        onSubmit={handleSaveBudget}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
            Danh mục chi tiêu
          </label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100"
          >
            {expenseCategories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.icon} {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
            Hạn mức tháng (VND)
          </label>
          <input
            type="text"
            inputMode="numeric"
            value={
              Number(limitText) > 0
                ? new Intl.NumberFormat("vi-VN").format(Number(limitText))
                : ""
            }
            onChange={(e) => setLimitText(e.target.value.replace(/[^\d]/g, ""))}
            className="w-full px-3 py-2.5 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
        >
          <Plus className="w-4 h-4" />
          Lưu hạn mức
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {budgetStatuses.length === 0 ? (
          <div className="md:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-12 text-center text-sm text-slate-500">
            Chưa có ngân sách nào cho {formatMonthLabel(selectedMonth)}. Hãy thêm ở trên!
          </div>
        ) : (
          budgetStatuses.map((item) => {
            const barColor =
              item.status === "exceeded"
                ? "bg-rose-500"
                : item.status === "warning"
                ? "bg-amber-500"
                : "bg-emerald-500";
            const badgeText =
              item.status === "exceeded"
                ? "Vượt ngân sách"
                : item.status === "warning"
                ? "Sắp đạt hạn mức"
                : "An toàn";
            const badgeClass =
              item.status === "exceeded"
                ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                : item.status === "warning"
                ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300";

            return (
              <div
                key={item.budget.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{item.category?.icon ?? "📌"}</span>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item.category?.name ?? "Danh mục"}
                      </h3>
                      <span
                        className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[11px] font-medium ${badgeClass}`}
                      >
                        {badgeText} ({item.percentage}%)
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void deleteBudget(item.budget.id)}
                    aria-label="Xóa ngân sách"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${barColor}`}
                    style={{ width: `${Math.min(100, item.percentage)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>Đã chi: {formatCurrency(item.spent)}</span>
                  <span>
                    {item.remaining >= 0
                      ? `Còn lại: ${formatCurrency(item.remaining)}`
                      : `Vượt: ${formatCurrency(Math.abs(item.remaining))}`}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
