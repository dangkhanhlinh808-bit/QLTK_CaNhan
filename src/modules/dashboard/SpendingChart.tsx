"use client";

import React from "react";
import { formatCompactCurrency, formatCurrency } from "@/core/utils/format";
import { useExpenseStore } from "@/modules/store/ExpenseProvider";

export function SpendingChart() {
  const { dailySeries, expenseBreakdown, monthlyStats } = useExpenseStore();

  const maxDailyValue = Math.max(
    1,
    ...dailySeries.map((d) => Math.max(d.expense, d.income))
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
      {/* Daily Bar Chart */}
      <div className="lg:col-span-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Biểu đồ thu chi theo ngày
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Theo dõi nhịp chi tiêu trong tháng
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> Thu
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span className="w-2.5 h-2.5 rounded-xs bg-rose-500" /> Chi
            </span>
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="min-w-[420px] h-44 flex items-end gap-1 pt-4">
            {dailySeries.map((item) => {
              const incomeH =
                item.income > 0
                  ? Math.max(6, Math.round((item.income / maxDailyValue) * 100))
                  : 0;
              const expenseH =
                item.expense > 0
                  ? Math.max(6, Math.round((item.expense / maxDailyValue) * 100))
                  : 0;
              const showLabel =
                item.day === 1 || item.day % 5 === 0 || item.day === dailySeries.length;

              return (
                <div
                  key={item.day}
                  className="flex-1 h-full flex flex-col items-center justify-end group relative"
                  title={`Ngày ${item.label}: Thu ${formatCompactCurrency(item.income)} | Chi ${formatCompactCurrency(item.expense)}`}
                >
                  <div className="w-full flex-1 flex items-end justify-center gap-[2px]">
                    {incomeH > 0 && (
                      <div
                        className="w-1.5 sm:w-2 rounded-t-sm bg-emerald-500/90 transition-all"
                        style={{ height: `${incomeH}%` }}
                      />
                    )}
                    {expenseH > 0 && (
                      <div
                        className="w-1.5 sm:w-2 rounded-t-sm bg-rose-500/90 transition-all"
                        style={{ height: `${expenseH}%` }}
                      />
                    )}
                    {incomeH === 0 && expenseH === 0 && (
                      <div className="w-1.5 h-[2px] rounded-full bg-slate-200 dark:bg-slate-800" />
                    )}
                  </div>
                  <span className="mt-1.5 text-[10px] text-slate-400 tabular-nums h-3">
                    {showLabel ? item.day : ""}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Cơ cấu chi tiêu
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tổng chi: {formatCurrency(monthlyStats.totalExpense)}
            </p>
          </div>
        </div>

        {expenseBreakdown.length === 0 ? (
          <div className="h-40 flex items-center justify-center text-xs text-slate-400 text-center">
            Chưa có khoản chi nào trong tháng này
          </div>
        ) : (
          <div className="space-y-3">
            {expenseBreakdown.slice(0, 6).map((item) => (
              <div key={item.categoryId} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-200 truncate flex items-center gap-1.5">
                    <span>{item.icon}</span>
                    <span>{item.categoryName}</span>
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums shrink-0 ml-2">
                    {formatCompactCurrency(item.amount)} ({item.percentage}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(4, item.percentage)}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
