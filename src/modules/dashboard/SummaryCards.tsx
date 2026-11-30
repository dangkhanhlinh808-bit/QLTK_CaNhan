"use client";

import React from "react";
import { ArrowDownLeft, ArrowUpRight, PiggyBank, Wallet } from "lucide-react";
import { formatCompactCurrency, formatCurrency, formatMonthLabel } from "@/core/utils/format";
import { useExpenseStore } from "@/modules/store/ExpenseProvider";

export function SummaryCards() {
  const {
    totalBalance,
    monthlyStats,
    walletBalances,
    selectedMonth,
    setActiveTab,
  } = useExpenseStore();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white p-5 shadow-md">
          <div className="flex items-center justify-between text-indigo-100 text-xs font-medium">
            <span>Tổng số dư các ví</span>
            <Wallet className="w-4 h-4" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">
            {formatCurrency(totalBalance)}
          </p>
          <p className="mt-1.5 text-xs text-indigo-100/90">
            {walletBalances.length} ví đang hoạt động
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Thu nhập ({formatMonthLabel(selectedMonth)})</span>
            <span className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
              <ArrowDownLeft className="w-4 h-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            +{formatCurrency(monthlyStats.totalIncome)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Dòng tiền vào trong tháng
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Chi tiêu ({formatMonthLabel(selectedMonth)})</span>
            <span className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">
            -{formatCurrency(monthlyStats.totalExpense)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {monthlyStats.transactionCount} giao dịch trong tháng
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Chênh lệch tháng</span>
            <span className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
              <PiggyBank className="w-4 h-4" />
            </span>
          </div>
          <p
            className={`mt-2 text-2xl font-bold tabular-nums ${
              monthlyStats.netBalance >= 0
                ? "text-slate-900 dark:text-slate-100"
                : "text-rose-600 dark:text-rose-400"
            }`}
          >
            {monthlyStats.netBalance >= 0 ? "+" : ""}
            {formatCurrency(monthlyStats.netBalance)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Tỷ lệ tiết kiệm:{" "}
            <strong className="text-slate-700 dark:text-slate-200">
              {monthlyStats.savingsRate}%
            </strong>
          </p>
        </div>
      </div>

      {/* Horizontal Wallet Strip */}
      <div className="flex gap-2.5 overflow-x-auto pb-1">
        {walletBalances.map((wallet) => (
          <button
            key={wallet.id}
            type="button"
            onClick={() => setActiveTab("categories")}
            title="Nhấn để chỉnh sửa số dư ví"
            className="min-w-[165px] flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors text-left shrink-0"
          >
            <span className="text-xl">{wallet.icon}</span>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {wallet.name}
              </p>
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                {formatCompactCurrency(wallet.currentBalance)}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
