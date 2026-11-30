"use client";

import React, { useMemo } from "react";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { filterTransactions } from "@/core/services/analytics";
import type { Transaction } from "@/core/types";
import { formatCurrency, formatDateVi } from "@/core/utils/format";
import { useExpenseStore } from "@/modules/store/ExpenseProvider";

interface RecentTransactionsProps {
  onEdit: (tx: Transaction) => void;
}

export function RecentTransactions({ onEdit }: RecentTransactionsProps) {
  const { snapshot, selectedMonth, setActiveTab, budgetStatuses } =
    useExpenseStore();

  const categoryMap = useMemo(
    () => new Map(snapshot.categories.map((c) => [c.id, c])),
    [snapshot.categories]
  );

  const recent = useMemo(
    () =>
      filterTransactions(snapshot.transactions, { month: selectedMonth }).slice(
        0,
        5
      ),
    [selectedMonth, snapshot.transactions]
  );

  const alertBudgets = budgetStatuses.filter((b) => b.status !== "safe");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
      <div className="lg:col-span-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Giao dịch gần đây
          </h3>
          <button
            type="button"
            onClick={() => setActiveTab("transactions")}
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recent.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-400">
            Tháng này chưa có giao dịch nào.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recent.map((tx) => {
              const cat = categoryMap.get(tx.categoryId);
              const isIncome = tx.type === "income";
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => onEdit(tx)}
                  className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-lg px-2 -mx-2 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-lg">{cat?.icon ?? "📌"}</span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {tx.note || cat?.name || "Giao dịch"}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {cat?.name} • {formatDateVi(tx.date)}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-sm font-bold tabular-nums shrink-0 ${
                      isIncome
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {isIncome ? "+" : "-"}
                    {formatCurrency(tx.amount)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Theo dõi ngân sách
          </h3>
          <button
            type="button"
            onClick={() => setActiveTab("budgets")}
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Thiết lập <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {budgetStatuses.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-400">
            Bạn chưa đặt hạn mức ngân sách cho tháng này.
          </p>
        ) : (
          <div className="space-y-3">
            {alertBudgets.length > 0 && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-xs">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  Có {alertBudgets.length} danh mục sắp đạt hoặc vượt hạn mức!
                </span>
              </div>
            )}

            {budgetStatuses.slice(0, 4).map((b) => {
              const barColor =
                b.status === "exceeded"
                  ? "bg-rose-500"
                  : b.status === "warning"
                  ? "bg-amber-500"
                  : "bg-emerald-500";
              return (
                <div key={b.budget.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {b.category?.icon} {b.category?.name ?? "Danh mục"}
                    </span>
                    <span className="tabular-nums text-slate-600 dark:text-slate-300">
                      {b.percentage}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barColor}`}
                      style={{ width: `${Math.min(100, b.percentage)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
