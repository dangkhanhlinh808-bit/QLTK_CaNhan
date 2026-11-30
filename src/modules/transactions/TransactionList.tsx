"use client";

import React, { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { filterTransactions } from "@/core/services/analytics";
import type { Transaction, TransactionType } from "@/core/types";
import { formatCurrency, formatDateVi } from "@/core/utils/format";
import { useExpenseStore } from "@/modules/store/ExpenseProvider";

interface TransactionListProps {
  onAddNew: () => void;
  onEdit: (tx: Transaction) => void;
}

export function TransactionList({ onAddNew, onEdit }: TransactionListProps) {
  const { snapshot, selectedMonth, deleteTransaction } = useExpenseStore();
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TransactionType | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [walletFilter, setWalletFilter] = useState<string>("all");
  const [scopeAllMonths, setScopeAllMonths] = useState(false);

  const categoryMap = useMemo(
    () => new Map(snapshot.categories.map((c) => [c.id, c])),
    [snapshot.categories]
  );
  const walletMap = useMemo(
    () => new Map(snapshot.wallets.map((w) => [w.id, w])),
    [snapshot.wallets]
  );

  const filtered = useMemo(
    () =>
      filterTransactions(snapshot.transactions, {
        month: scopeAllMonths ? "all" : selectedMonth,
        type: typeFilter,
        categoryId: categoryFilter,
        walletId: walletFilter,
        query,
      }),
    [
      categoryFilter,
      query,
      scopeAllMonths,
      selectedMonth,
      snapshot.transactions,
      typeFilter,
      walletFilter,
    ]
  );

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filtered) {
      if (tx.type === "income") income += tx.amount;
      else expense += tx.amount;
    }
    return { income, expense };
  }, [filtered]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Sổ giao dịch
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Tìm kiếm, lọc và quản lý toàn bộ thu chi của bạn
          </p>
        </div>
        <button
          type="button"
          onClick={onAddNew}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          Thêm giao dịch
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm theo ghi chú..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as TransactionType | "all")
            }
            className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100"
          >
            <option value="all">Tất cả loại</option>
            <option value="expense">Chỉ chi tiêu</option>
            <option value="income">Chỉ thu nhập</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100"
          >
            <option value="all">Tất cả danh mục</option>
            {snapshot.categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.icon} {cat.name}
              </option>
            ))}
          </select>

          <select
            value={walletFilter}
            onChange={(e) => setWalletFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100"
          >
            <option value="all">Tất cả ví</option>
            {snapshot.wallets.map((w) => (
              <option key={w.id} value={w.id}>
                {w.icon} {w.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-500 dark:text-slate-400">
          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={scopeAllMonths}
              onChange={(e) => setScopeAllMonths(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Hiển thị tất cả các tháng
          </label>
          <div className="flex flex-wrap gap-3 font-medium">
            <span>{filtered.length} giao dịch</span>
            <span className="text-emerald-600 dark:text-emerald-400">
              Thu: +{formatCurrency(totals.income)}
            </span>
            <span className="text-rose-600 dark:text-rose-400">
              Chi: -{formatCurrency(totals.expense)}
            </span>
          </div>
        </div>
      </div>

      {/* Transaction Items */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Chưa có giao dịch nào phù hợp với bộ lọc hiện tại.
            </p>
            <button
              type="button"
              onClick={onAddNew}
              className="mt-3 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              + Ghi nhận giao dịch đầu tiên
            </button>
          </div>
        ) : (
          filtered.map((tx) => {
            const cat = categoryMap.get(tx.categoryId);
            const wallet = walletMap.get(tx.walletId);
            const isIncome = tx.type === "income";

            return (
              <div
                key={tx.id}
                className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                    style={{
                      backgroundColor: `${cat?.color ?? "#64748b"}1a`,
                    }}
                  >
                    {cat?.icon ?? "📌"}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {tx.note || cat?.name || "Giao dịch"}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2">
                      <span>{cat?.name ?? "Khác"}</span>
                      <span>•</span>
                      <span>
                        {wallet?.icon} {wallet?.name ?? "Ví"}
                      </span>
                      <span>•</span>
                      <span>{formatDateVi(tx.date)}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                  <span
                    className={`text-sm sm:text-base font-bold tabular-nums ${
                      isIncome
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {isIncome ? "+" : "-"}
                    {formatCurrency(tx.amount)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(tx)}
                      aria-label="Sửa giao dịch"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteTransaction(tx.id)}
                      aria-label="Xóa giao dịch"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
