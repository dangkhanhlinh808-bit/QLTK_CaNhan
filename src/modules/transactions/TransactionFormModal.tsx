"use client";

import React, { useMemo, useState } from "react";
import { X } from "lucide-react";
import type { Transaction, TransactionType } from "@/core/types";
import { formatCompactCurrency, getTodayDateString } from "@/core/utils/format";
import { useExpenseStore } from "@/modules/store/ExpenseProvider";

interface TransactionFormModalProps {
  open: boolean;
  editingTransaction: Transaction | null;
  onClose: () => void;
}

const QUICK_AMOUNTS = [50_000, 100_000, 200_000, 500_000, 1_000_000];

export function TransactionFormModal({
  open,
  editingTransaction,
  onClose,
}: TransactionFormModalProps) {
  if (!open) return null;

  return (
    <TransactionFormContent
      key={editingTransaction?.id ?? "new"}
      editingTransaction={editingTransaction}
      onClose={onClose}
    />
  );
}

function TransactionFormContent({
  editingTransaction,
  onClose,
}: Omit<TransactionFormModalProps, "open">) {
  const { snapshot, addTransaction, updateTransaction } = useExpenseStore();

  const initialType: TransactionType = editingTransaction?.type ?? "expense";
  const defaultCategory = snapshot.categories.find((c) => c.type === initialType);

  const [type, setType] = useState<TransactionType>(initialType);
  const [amountText, setAmountText] = useState(
    editingTransaction ? String(editingTransaction.amount) : ""
  );
  const [categoryId, setCategoryId] = useState(
    editingTransaction?.categoryId ?? defaultCategory?.id ?? ""
  );
  const [walletId, setWalletId] = useState(
    editingTransaction?.walletId ?? snapshot.wallets[0]?.id ?? ""
  );
  const [date, setDate] = useState(
    editingTransaction?.date ?? getTodayDateString()
  );
  const [note, setNote] = useState(editingTransaction?.note ?? "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const availableCategories = useMemo(
    () => snapshot.categories.filter((c) => c.type === type),
    [snapshot.categories, type]
  );

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const matching = snapshot.categories.filter((c) => c.type === nextType);
    if (!matching.some((c) => c.id === categoryId)) {
      setCategoryId(matching[0]?.id ?? "");
    }
  };

  const parsedAmount = Number(amountText.replace(/[^\d]/g, ""));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsedAmount || parsedAmount <= 0) {
      setError("Vui lòng nhập số tiền lớn hơn 0.");
      return;
    }
    if (!categoryId) {
      setError("Vui lòng chọn danh mục.");
      return;
    }
    if (!walletId) {
      setError("Vui lòng chọn ví.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        type,
        amount: parsedAmount,
        categoryId,
        walletId,
        date,
        note,
      };
      if (editingTransaction) {
        await updateTransaction(editingTransaction.id, payload);
      } else {
        await addTransaction(payload);
      }
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {editingTransaction ? "Chỉnh sửa giao dịch" : "Thêm giao dịch mới"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => handleTypeChange("expense")}
              className={`py-2.5 text-sm font-semibold rounded-lg transition-all ${
                type === "expense"
                  ? "bg-rose-500 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              Chi tiêu
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange("income")}
              className={`py-2.5 text-sm font-semibold rounded-lg transition-all ${
                type === "income"
                  ? "bg-emerald-500 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              Thu nhập
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              Số tiền (VND)
            </label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="Ví dụ: 150000"
              value={
                parsedAmount > 0
                  ? new Intl.NumberFormat("vi-VN").format(parsedAmount)
                  : ""
              }
              onChange={(e) => setAmountText(e.target.value.replace(/[^\d]/g, ""))}
              className="w-full px-4 py-3 text-xl font-bold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              autoFocus
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {QUICK_AMOUNTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmountText(String(val))}
                  className="px-2.5 py-1 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950/60 transition-colors"
                >
                  {formatCompactCurrency(val)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              Danh mục
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {availableCategories.map((cat) => {
                const selected = cat.id === categoryId;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-left text-xs font-medium transition-all ${
                      selected
                        ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500"
                        : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span className="text-base leading-none">{cat.icon}</span>
                    <span className="truncate">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Ví / Nguồn tiền
              </label>
              <select
                value={walletId}
                onChange={(e) => setWalletId(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {snapshot.wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.icon} {w.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Ngày giao dịch
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              Ghi chú
            </label>
            <input
              type="text"
              placeholder="Ví dụ: Ăn trưa văn phòng, đổ xăng..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={120}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition-colors"
            >
              {editingTransaction ? "Cập nhật" : "Lưu giao dịch"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
